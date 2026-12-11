using AngleSharp.Common;
using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Managers.Notifications;
using EcdLink.Api.CoreApi.Security.Managers.TokenAccess;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Helpers;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Security.Managers;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Execution;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using NPOI.SS.UserModel;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{

    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class ImportUserMutationExtension
    {
        [Permission(PermissionGroups.PORTAL, GraphActionEnum.Create)]
        public async Task<UserImportModel> ImportHealthCareWorkersAsync(
          [Service] IHttpContextAccessor httpContextAccessor,
          IGenericRepositoryFactory repoFactory,
          [Service] InvitationNotificationManager notificationManager,
          [Service] ITokenManager<ApplicationUser, InvitationTokenManager> invitationManager,
          [Service] ILogger<ImportUserMutationExtension> _logger,
          ApplicationUserManager userManager,
          string file)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update health care worker data.");
            }

            string currentUserId = httpContextAccessor.HttpContext.GetUser()?.Id.ToString();

            var clinicRepo = repoFactory.CreateGenericRepository<Clinic>(userContext: currentUserId);
            var clinicIds = clinicRepo.GetAll().Select(c => c.Id.ToString()).ToList();

            if (file is null || currentUserId is null)
            {
                throw new GraphQLException("Invalid input.");
            }

            ApplicationUser currentUser = await userManager.FindByIdAsync(currentUserId);
            var userIsAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR);
            if (!userIsAdmin)
                throw new GraphQLException("You do not have permission to use this function.");

            Guid tenantId = TenantExecutionContext.Tenant.Id;

            var userImportList = new List<ApplicationUser>();
            var hcwUsers = new Dictionary<string, HealthCareWorker>();
            var createdUsers = new List<string>();
            var hcwToClinicMap = new Dictionary<string, string>();

            var validationErrors = new List<InputValidationError>();

            var bytes = Convert.FromBase64String(file);
            using MemoryStream fileStream = new MemoryStream(bytes);
            var workbook = WorkbookFactory.Create(fileStream);

            var sheet = workbook.GetSheetAt(0);
            var headerRow = sheet.GetRow(0);

            var idPassportDuplications = ValidateIdPassportDuplications(sheet);

            // Skip header row by starting at 1.
            for (var row = 1; row <= sheet.LastRowNum; row++)
            {
                var currentRow = sheet.GetRow(row);

                if (currentRow is null)
                {
                    break;
                }
                var idOrPassport = ExcelHelper.GetCellValue(currentRow.GetCell(0));
                var id = UserHelper.CoerceValidSAID(ExcelHelper.GetCellValue(currentRow.GetCell(1)));
                var passport = ExcelHelper.GetCellValue(currentRow.GetCell(2));
                var firstName = ExcelHelper.GetCellValue(currentRow.GetCell(3));
                var surname = ExcelHelper.GetCellValue(currentRow.GetCell(4));
                var cellphone = ExcelHelper.GetCellValue(currentRow.GetCell(5));
                var clinicId = ExcelHelper.GetCellValue(currentRow.GetCell(6));

                if (idOrPassport is null
                    && id is null
                    && passport is null
                    && firstName is null
                    && surname is null
                    && cellphone is null
                    && clinicId is null)
                    continue;

                var rowErrors = GetCHWValidationErrors(idOrPassport, id, passport, firstName, surname, cellphone, clinicId, clinicIds);

                if (idPassportDuplications.Any())
                {
                    // If there is duplicate id or passport numbers add them to the row error list
                    var duplicateError = idPassportDuplications.Where(x => x.Row == row).FirstOrDefault();
                    if (duplicateError != null)
                    {
                        rowErrors.Add(duplicateError.Errors.GetItemByIndex(0).ToString());
                    }
                }

                // Collect all row errors.
                // Could be on a row with no errors, but previous rows had errors.
                if (rowErrors.Any() || validationErrors.Any())
                {
                    // Dont add null rows
                    if (rowErrors.Any())
                    {
                        validationErrors.Add(new InputValidationError(row, rowErrors, $"Errors on row {row}."));
                    }

                    // Do not continue processing if errors.
                    continue;
                }
                var insertedDate = DateTime.UtcNow;
                var userId = Guid.NewGuid();
                var user = new ApplicationUser()
                {
                    Id = userId,
                    IdNumber = id,
                    UserName = idOrPassport?.ToLowerInvariant() == "id" ? id : passport,
                    FirstName = firstName,
                    Surname = surname,
                    FullName = $"{firstName} {surname}",
                    WhatsAppNumber = UserHelper.NormalizePhoneNumber(cellphone),
                    PhoneNumber = UserHelper.NormalizePhoneNumber(cellphone),
                    PhoneNumberConfirmed = true,
                    PendingPhoneNumber = null,
                    ContactPreference = MessageTypeConstants.SMS,
                    TenantId = tenantId,
                    InsertedDate = insertedDate,
                    IsActive = true,
                };
                userImportList.Add(user);

                // Add usernames to dictionary, will return false on duplicate.
                if (!hcwToClinicMap.TryAdd(user.UserName, clinicId))
                    validationErrors.Add(new InputValidationError(row, new List<string> { }, $"Duplicate user: {user.UserName}."));

                // Add new community health worker.
                hcwUsers.Add(user.UserName,
                    new HealthCareWorker()
                    {
                        Id = user.Id,
                        User = user,
                        IsRegistered = false,
                        ConsentForPhoto = false,
                        InsertedDate = insertedDate,
                        ClinicId = new Guid(clinicId),
                        TenantId = tenantId,
                        IsActive = true,
                        ClickedVisitTab = false,
                        ClickedProgressTab = false,
                        ClickedReferralsTab = false,
                        ClickedContactTab = false,
                        ClickedDashboardClientsTab = false,
                        ClickedDashboardClientsTabB = false,
                        ClickedDashboardVisitsTab = false,
                        ClickedDashboardHighlightsTab = false
                    });
            }

            if (validationErrors.Any())
                return new UserImportModel()
                {
                    ValidationErrors = validationErrors
                };

            var communityHealthWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: currentUserId);

            var rowNum = 0;
            foreach (var user in userImportList)
            {
                rowNum++;
                var userExists = await userManager.FindByNameAsync(user.UserName);

                if (userExists is not null)
                {
                    validationErrors.Add(
                        new InputValidationError(rowNum, new List<string> { }, $"User already exists: {user.UserName}")
                        );
                    continue;
                }

                if (!string.IsNullOrWhiteSpace(user.IdNumber))
                {
                    var normalizedIdNumber = user.IdNumber.Trim().ToLowerInvariant();
                    var idNumberInUse = userManager.Users.Any(u =>
                        u.IdNumber != null
                        && u.IdNumber.ToLower() == normalizedIdNumber);

                    if (idNumberInUse)
                    {
                        validationErrors.Add(
                            new InputValidationError(rowNum, new List<string> { }, $"ID number or passport already exists: {user.IdNumber}")
                            );
                    }
                }
            }

            // Return errors before trying to create users so the list doesn't need to be diff'd for users that were created.
            if (validationErrors.Any())
                return new UserImportModel()
                {
                    ValidationErrors = validationErrors
                };

            rowNum = 0;
            foreach (var user in userImportList)
            {
                rowNum++;

                var created = await userManager.CreateAsync(user);

                if (!created.Succeeded)
                {
                    validationErrors.Add(
                        new InputValidationError(rowNum, new List<string> { $": {string.Join(',', created.Errors.Select(e => e.Description))}" }, "Could not create this user.")
                        );
                    continue;
                }

                IdentityResult addToRoleResult = null;
                try
                {
                    addToRoleResult = await userManager.AddToRoleAsync(user, RolesGG.HEALTH_CARE_WORKER);
                }
                catch (Exception)
                {
                    validationErrors.Add(
                        new InputValidationError(
                            rowNum,
                            addToRoleResult?.Errors.Select(e => e.Description),
                            $"Could not add user to role: {RolesGG.HEALTH_CARE_WORKER}."));
                }

                try
                {
                    var hcw = hcwUsers.First(u => u.Key == user.UserName).Value;
                    hcw.UserId = user.Id;

                    communityHealthWorkerRepo.Insert(hcw);
                }
                catch (Exception)
                {
                    validationErrors.Add(new InputValidationError(
                        rowNum,
                        addToRoleResult?.Errors?.Select(e => e?.Description?.ToString()),
                        $"Could not create {RolesGG.HEALTH_CARE_WORKER}."));
                    continue;
                }

                createdUsers.Add(user.UserName);

                try
                {
                    var token = await invitationManager.GenerateTokenAsync(user);

                    if (string.IsNullOrWhiteSpace(token))
                    {
                        validationErrors.Add(new InputValidationError(rowNum, null, $"Could not generate invitation token for user: {user.UserName}"));
                        continue;
                    }
                    await notificationManager.SendInvitationAsync(user, token);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, $"Could not send invitation to user: {user?.UserName}");
                    validationErrors.Add(new InputValidationError(rowNum, new string[] { ex.Message }, $"Could not send invitation to user: {user?.UserName}"));
                }
            }

            return new UserImportModel()
            {
                CreatedUsers = createdUsers,
                ValidationErrors = validationErrors
            };

            // Local function
            static List<string> GetCHWValidationErrors(
                string idOrPassport,
                string id,
                string passport,
                string firstName,
                string surname,
                string cellphone,
                string clinicId,
                List<string> clinicIds)
            {
                var errors = new List<string>();
                if (idOrPassport is null)
                    errors.Add("Type of identification is empty");

                var valid = new string[] { "id", "passport" };
                if (!valid.Contains(idOrPassport))
                    errors.Add($"Type of identification must be {string.Join(", ", valid)}");

                if (idOrPassport?.ToLowerInvariant() == "id" && string.IsNullOrEmpty(id))
                {
                    errors.Add("Id is empty");
                }

                if (idOrPassport?.ToLowerInvariant() == "id" && !string.IsNullOrEmpty(id))
                {
                    var isValidId = UserHelper.IsSAIDValid(id);
                    if (isValidId == false)
                    {
                        errors.Add("Id is invalid for " + id);
                    }
                }

                if (idOrPassport.ToLowerInvariant() == "passport" && string.IsNullOrEmpty(passport))
                {
                    errors.Add("Passport is empty");
                }

                if (firstName is null || firstName.Length == 0)
                    errors.Add("First Name is empty.");

                if (surname is null || surname.Length == 0)
                    errors.Add("Surname is empty.");

                if (cellphone is null || cellphone.Length == 0)
                    errors.Add("Cellphone is empty.");

                if (clinicId is null || clinicId.Length == 0)
                {
                    errors.Add("Clinic Id is empty.");
                } else
                {
                    if (!clinicIds.Contains(clinicId))
                    {
                        errors.Add("Invalid clinic Id.");
                    }
                }

                return errors;
            }
        }

        [Permission(PermissionGroups.PORTAL, GraphActionEnum.Create)]
        public async Task<UserImportModel> ImportTeamLeadsAsync(
          [Service] IHttpContextAccessor httpContextAccessor,
          [Service] ILogger<ImportUserMutationExtension> _logger,
          [Service] InvitationNotificationManager notificationManager,
          [Service] ITokenManager<ApplicationUser, InvitationTokenManager> invitationManager,
          IGenericRepositoryFactory repoFactory,
          ApplicationUserManager userManager,
          string file)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update team lead data.");
            }

            string currentUserId = httpContextAccessor.HttpContext.GetUser()?.Id.ToString();
            ApplicationUser currentUser = await userManager.FindByIdAsync(currentUserId);

            if (file is null || currentUserId is null)
            {
                throw new GraphQLException("Invalid input.");
            }

            var userIsAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR);
            if (!userIsAdmin)
                throw new GraphQLException("You do not have permission to use this function.");

            Guid tenantId = TenantExecutionContext.Tenant.Id;
            var userImportList = new List<ApplicationUser>();
            var teamLeadUsers = new Dictionary<string, TeamLead>();
            var createdUsers = new List<string>();
            var validationErrors = new List<InputValidationError>();

            var bytes = Convert.FromBase64String(file);
            using MemoryStream fileStream = new MemoryStream(bytes);
            var workbook = WorkbookFactory.Create(fileStream);

            var sheet = workbook.GetSheetAt(0);
            var headerRow = sheet.GetRow(0);

            var idPassportDuplications = ValidateIdPassportDuplications(sheet);

            // Skip header row by starting at 1.
            for (var row = 1; row <= sheet.LastRowNum; row++)
            {
                var currentRow = sheet.GetRow(row);

                if (currentRow != null)
                {
                    var idOrPassport = ExcelHelper.GetCellValue(currentRow.GetCell(0));
                    var id = UserHelper.CoerceValidSAID(
                        ExcelHelper.GetCellValue(currentRow.GetCell(1)));
                    var passport = ExcelHelper.GetCellValue(currentRow.GetCell(2));
                    var firstName = ExcelHelper.GetCellValue(currentRow.GetCell(3));
                    var surname = ExcelHelper.GetCellValue(currentRow.GetCell(4));
                    var cellphone = ExcelHelper.GetCellValue(currentRow.GetCell(5));
                    var email = ExcelHelper.GetCellValue(currentRow.GetCell(6));

                    if (idOrPassport is null
                        && id is null
                        && passport is null
                        && firstName is null
                        && surname is null
                        && cellphone is null
                        && email is null
                        )
                        continue;

                    var rowErrors = GetTeamLeadValidationErrors(idOrPassport, id, passport, firstName, surname, cellphone, email);

                    if (idPassportDuplications.Any())
                    {
                        // If there is duplicate id or passport numbers add them to the row error list
                        var duplicateError = idPassportDuplications.Where(x => x.Row == row).FirstOrDefault();
                        if (duplicateError != null)
                        {
                            rowErrors.Add(duplicateError.Errors.GetItemByIndex(0).ToString());
                        }
                    }

                    // Collect all row errors.
                    // Could be on a row with no errors, but previous rows had errors.
                    if (rowErrors.Any() || validationErrors.Any())
                    {
                        // Dont add null rows
                        if (rowErrors.Any())
                        {
                            validationErrors.Add(new InputValidationError(row, rowErrors));
                        }

                        // Do not continue processing if errors.
                        continue;
                    }
                    
                    var insertedDate = DateTime.UtcNow;

                    var userId = Guid.NewGuid();
                    var user = new ApplicationUser()
                    {
                        Id = userId,
                        IdNumber = id,
                        UserName = idOrPassport?.ToLowerInvariant() == "id" ? id : passport,
                        FirstName = firstName,
                        Surname = surname,
                        FullName = $"{firstName} {surname}",
                        Email = email,
                        WhatsAppNumber = UserHelper.NormalizePhoneNumber(cellphone),
                        PhoneNumber = UserHelper.NormalizePhoneNumber(cellphone),
                        PhoneNumberConfirmed = true,
                        PendingPhoneNumber = null,
                        ContactPreference = MessageTypeConstants.SMS,
                        TenantId = tenantId,
                        InsertedDate = insertedDate,
                        IsActive = true,
                    };
                    userImportList.Add(user);

                    // Add new community health worker.
                    teamLeadUsers.Add(user.UserName,
                        new TeamLead()
                        {
                            Id = user.Id,
                            User = user,
                            JobTitle = RolesGG.TEAM_LEAD,
                            TenantId = tenantId,
                            InsertedDate = insertedDate,
                            IsActive = true
                        });
                }
            }

            var rowNum = 0;
            foreach (var user in userImportList)
            {
                rowNum++;

                var userExists = await userManager.FindByNameAsync(user.UserName);

                if (userExists is not null)
                {
                    validationErrors.Add(
                        new InputValidationError(rowNum, new List<string> { }, $"User already exists: {user.UserName}")
                        );
                    continue;
                }

                if (!string.IsNullOrWhiteSpace(user.IdNumber))
                {
                    var normalizedIdNumber = user.IdNumber.Trim().ToLowerInvariant();
                    var idNumberInUse = userManager.Users.Any(u =>
                        u.IdNumber != null
                        && u.IdNumber.ToLower() == normalizedIdNumber);

                    if (idNumberInUse)
                    {
                        validationErrors.Add(
                            new InputValidationError(rowNum, new List<string> { }, $"ID number or passport already exists: {user.IdNumber}")
                            );
                    }
                }
            }

            // Return errors before trying to create users so the list doesn't need to be diff'd for users that were created.
            if (validationErrors.Any())
                return new UserImportModel() { ValidationErrors = validationErrors };

            // Create Team Leads
            var teamLeadRepo = repoFactory.CreateGenericRepository<TeamLead>(userContext: currentUserId);

            rowNum = 0;
            foreach (var user in userImportList)
            {
                rowNum++;

                var created = await userManager.CreateAsync(user);
                if (!created.Succeeded)
                {
                    validationErrors.Add(
                        new InputValidationError(rowNum, new List<string> { $": {string.Join(',', created.Errors.Select(e => e.Description))}" }, "Could not create this user.")
                        );
                    continue;
                }

                IdentityResult addToRoleResult = null;
                try
                {
                    addToRoleResult = await userManager.AddToRoleAsync(user, RolesGG.TEAM_LEAD);
                    if (!addToRoleResult.Succeeded)
                    {
                        validationErrors.Add(
                        new InputValidationError(
                            rowNum,
                            addToRoleResult?.Errors.Select(e => e.Description),
                            $"Could not add user to role: {RolesGG.TEAM_LEAD}."));
                        continue;
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex.Message, ex);
                    validationErrors.Add(
                        new InputValidationError(
                            rowNum,
                            addToRoleResult?.Errors.Select(e => e.Description),
                            $"Could not add user to role: {RolesGG.TEAM_LEAD}."));
                    continue;
                }

                if (addToRoleResult != null)
                {
                    // Get the current tl's user.
                    var newTl = teamLeadUsers.First(tl => tl.Key == user.UserName).Value;

                    // Assign newly created user
                    newTl.UserId = user.Id;

                    try
                    {
                        teamLeadRepo.Insert(newTl);
                    }
                    catch (Exception ex)
                    {
                        validationErrors.Add(
                        new InputValidationError(
                            rowNum,
                            new string[] { ex.Message },
                            $"Could not create team lead for user: {user.UserName}."));
                        continue;
                    }
                }

                createdUsers.Add(user.UserName);

                try
                {
                    var token = await invitationManager.GenerateTokenAsync(user);

                    if (string.IsNullOrWhiteSpace(token))
                    {
                        validationErrors.Add(new InputValidationError(rowNum, null, $"Could not generate invitation token for user: {user.UserName}"));
                        continue;
                    }
                    await notificationManager.SendTeamLeadInvitationAsync(user, token);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex.Message, ex);
                    validationErrors.Add(new InputValidationError(rowNum, new string[] { ex.Message }, $"Could not send invitation to user: {user.UserName}"));
                }
            }

            return new UserImportModel()
            {
                CreatedUsers = createdUsers,
                ValidationErrors = validationErrors
            };

            // Local function
            static List<string> GetTeamLeadValidationErrors(
                string idOrPassport, 
                string id, 
                string passport, 
                string firstName, 
                string surname, 
                string cellphone, 
                string email)
            {
                var errors = new List<string>();
                if (idOrPassport is null)
                    errors.Add("Type of identification is empty");

                var valid = new string[] { "id", "passport" };
                if (!valid.Contains(idOrPassport))
                    errors.Add($"Type of identification must be {string.Join(", ", valid)}");

                if (idOrPassport?.ToLowerInvariant() == "id" && string.IsNullOrEmpty(id))
                {
                    errors.Add("Id is empty");
                }

                if (idOrPassport?.ToLowerInvariant() == "id" && !string.IsNullOrEmpty(id))
                {
                    var isValidId = UserHelper.IsSAIDValid(id);
                    if (isValidId == false)
                    {
                        errors.Add("Id is invalid for " + id);
                    }
                }

                if (idOrPassport.ToLowerInvariant() == "passport" && string.IsNullOrEmpty(passport))
                {
                    errors.Add("Passport is empty");
                }

                if (string.IsNullOrWhiteSpace(firstName)
                    || firstName.Length == 0)
                    errors.Add("First Name is empty.");

                if (string.IsNullOrWhiteSpace(surname)
                    || surname.Length == 0)
                    errors.Add("Surname is empty.");

                if (string.IsNullOrWhiteSpace(cellphone)
                    || cellphone.Length == 0)
                    errors.Add("Cellphone is empty.");

                if (!string.IsNullOrEmpty(email) // Email is optional
                    && !UserHelper.IsEmailValid(email))
                    errors.Add("Email is invalid");
                return errors;
            }
        }
    
        
        private List<InputValidationError> ValidateIdPassportDuplications(ISheet sheet)
        {
            var validationErrors = new List<InputValidationError>();
            var listItems = new Dictionary<int, String>();
            for (var row = 1; row <= sheet.LastRowNum; row++)
            {
                var currentRow = sheet.GetRow(row);

                if (currentRow is null)
                {
                    break;
                }

                var idOrPassport = ExcelHelper.GetCellValue(currentRow.GetCell(0));
                var id = UserHelper.CoerceValidSAID(ExcelHelper.GetCellValue(currentRow.GetCell(1)));
                var passport = ExcelHelper.GetCellValue(currentRow.GetCell(2));

                if (idOrPassport is null
                    && id is null
                    && passport is null)
                    continue;

                if (id != null)
                {
                    listItems.Add(row, id);
                }
                if (passport != null)
                {
                    listItems.Add(row, passport);
                }
            }

            var result = from item in listItems
                         group item by item.Value into groupedItems
                         where groupedItems.Count() > 1
                         select groupedItems;

            foreach (var row in result)
            {
                var sameValue = (from item in row select item.Key + "").ToArray();

                if (sameValue.Length > 0)
                {
                    for (int i = 0; i < sameValue.Length; i++)
                    {
                        validationErrors.Add(new InputValidationError(int.Parse(sameValue[i]), new List<string> { $"Duplicate ID or Passport number for {row.Key}" }, $"Errors on row {sameValue[i]}."));
                    }
                }
            }

            return validationErrors;
        }
    }
}
