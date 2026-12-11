using EcdLink.Api.CoreApi.GraphApi.Models;
using EcdLink.Api.CoreApi.Security.Managers;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Helpers;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Execution;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class UserMutationExtension
    {
        [Permission(PermissionGroups.USER, GraphActionEnum.Create)]
        public async Task<ApplicationUser> AddUser(
          [Service] IHttpContextAccessor httpContextAccessor,
          [Service] ILogger<UserMutationExtension> _logger,
          IGenericRepositoryFactory repoFactory,
          ApplicationUserManager userManager,
          UserModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to add user data.");
            }

            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;
            ApplicationUser currentUser = await userManager.FindByIdAsync(currentUserId.ToString());
            bool currentUserIsAdmin = false;
            Guid tenantId = TenantExecutionContext.Tenant.Id;

            if (input is null)
            {
                throw new GraphQLException("Invalid User input.");
            }

            if (input?.IsAdmin ?? false)
            {
                currentUserIsAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR) || await userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR);

                if (!currentUserIsAdmin)
                {
                    throw new GraphQLException("You may not create an admin user.");
                }
            }
            
            // Create new user.
            var id = string.IsNullOrEmpty(input.Id) ? Guid.NewGuid() : Guid.Parse(input.Id);
            var newUsername = FirstNonEmpty(input?.IdNumber, input?.Email) ?? Guid.NewGuid().ToString();

            // Reject reuse of an existing user id, username, or ID/passport number.
            var existingById = await userManager.FindByIdAsync(id.ToString());
            if (existingById is not null)
                throw new GraphQLException("User already exists.");

            await EnsureUserIdentityIsUniqueAsync(userManager, id, input?.IdNumber, newUsername);

            var newUser = new ApplicationUser
            {
                Id = id,
                PhoneNumber = input.PhoneNumber,
                UserName = newUsername,
                IdNumber = input.IdNumber,
                Email = input.Email,
                IsSouthAfricanCitizen = input.IsSouthAfricanCitizen ?? false,
                VerifiedByHomeAffairs = input.VerifiedByHomeAffairs ?? false,
                DateOfBirth = input.DateOfBirth ?? DateTime.MinValue,
                GenderId = input.GenderId,
                RaceId = input.RaceId,
                FirstName = input.FirstName,
                Surname = input.Surname,
                FullName = $"{input.FirstName} {input.Surname}",
                ContactPreference = input.ContactPreference ?? MessageTypeConstants.SMS,
                IsActive = true,
                ProfileImageUrl = input.ProfileImageUrl,
                TenantId = tenantId,
                LanguageId = input.LanguageId,
                InsertedDate = DateTime.UtcNow,
                UpdatedDate = null,
            };

            IdentityResult userCreatedResult = null;
            try
            {
                userCreatedResult = await userManager.CreateAsync(newUser);
            } catch (Exception ex)
            {
                _logger.LogError("Could not add user: {0}\nException:{1}", userCreatedResult?.Errors?.FirstOrDefault()?.Description, ex?.InnerException?.Message ?? ex.Message);
                throw new GraphQLException("Could not add user.");
            }

            if (!(userCreatedResult?.Succeeded ?? false))
            {
                _logger.LogError("Could not add user: {0}", userCreatedResult?.Errors?.FirstOrDefault()?.Description);
                throw new GraphQLException("Could not add user.");
            }

            // If requested, and allowed, add the admin role to the new user
            if (input.IsAdmin ?? false)
            {
                if (currentUserIsAdmin)
                {
                    var adminRoleResult = await userManager.AddToRoleAsync(newUser, Roles.ADMINISTRATOR);

                    if (!adminRoleResult.Succeeded)
                    {
                        _logger.LogError(adminRoleResult?.Errors?.FirstOrDefault()?.Description ??
                            "Could not add user to admin role.");
                        throw new GraphQLException();
                    }

                }
            }

            if (!string.IsNullOrWhiteSpace(input.Password))
            {
                var passwordCreatedResult = await userManager.AddPasswordAsync(newUser, input.Password);

                if (!passwordCreatedResult.Succeeded)
                {
                    _logger.LogError(passwordCreatedResult.Errors.First().Description);
                    throw new GraphQLException("Could not set user password.");
                }
            }

            // Returns a new user, which just so happens to be an instance of the ApplicationUserInputType
            return newUser;
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.Update)]
        public async Task<ApplicationUser> UpdateUser(
          ApplicationUserManager userManager,
          [Service] SecurityNotificationManager securityNotificationManager,
          [Service] ILogger<UserMutationExtension> logger,
          [Service] IHttpContextAccessor httpContextAccessor,
          IGenericRepositoryFactory repoFactory,
          string id,
          UserModel input)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update user data.");
            }

            var user = await userManager.FindByIdAsync(id);
            var currentUserId = httpContextAccessor.HttpContext.GetUser()?.Id;

            if (input is null)
                throw new GraphQLException("Input cannot be null.");

            if (user is null || currentUserId is null)
                throw new GraphQLException("User not found.");
            
            Guid tenantId = TenantExecutionContext.Tenant.Id;

            // Cross tenant, but allow admin user which has no tenant... 
            if (user.TenantId != tenantId && user.TenantId != null)
            {
                throw new GraphQLException("Cross tenant access denied.");
            }

            input.Id = id;

            if (input.ResetData is not null) {
                user.ResetData = input.ResetData;
            }

            // Phone Number
            var sendPhoneNumberVerification = false;
            var userPhoneNumberBeforeChange = user.PhoneNumber;
            if (input.PhoneNumber is not null 
                && input.PhoneNumber != user.PhoneNumber)
            {
                if (user.Id != currentUserId)
                {
                    user.PhoneNumber = UserHelper.NormalizePhoneNumber(replaceIfNotNullOrWhiteSpace(user.PhoneNumber, input.PhoneNumber));
                    user.PendingPhoneNumber = null;
                } 
                else
                {
                    var userIsTL = await userManager.IsInRoleAsync(user, RolesGG.TEAM_LEAD);
                    if (userIsTL)
                    {
                        sendPhoneNumberVerification = true;
                        user.PhoneNumber = UserHelper.NormalizePhoneNumber(replaceIfNotNullOrWhiteSpace(user.PhoneNumber, input.PhoneNumber));
                        user.PendingPhoneNumber = UserHelper.NormalizePhoneNumber(replaceIfNotNullOrWhiteSpace(user.PhoneNumber, input.PhoneNumber));
                        user.PhoneNumberConfirmed = false;
                    }
                }
            }

            if (input.WhatsAppNumber != null
                && input.WhatsAppNumber != user.WhatsAppNumber)
            {
                var normalizedWhatsAppNumber = replaceIfNotNullOrWhiteSpace(user.WhatsAppNumber, input.WhatsAppNumber);
                user.WhatsAppNumber = UserHelper.NormalizePhoneNumber(normalizedWhatsAppNumber);
            }

            // Mothers/infants may have a null UserName. Only Health Care Workers require a non-empty username.
            var isHealthCareWorker = repoFactory
                .CreateRepository<HealthCareWorker>(userContext: currentUserId)
                .GetByUserId(user.Id) != null;

            var idNumberChanged = input.IdNumber is not null
                && !string.Equals(input.IdNumber, user.IdNumber, StringComparison.OrdinalIgnoreCase);
            var candidateUserName = FirstNonEmpty(input?.UserName, idNumberChanged ? input.IdNumber : null);
            var userNameChanged = candidateUserName is not null
                && !string.Equals(candidateUserName, user.UserName, StringComparison.OrdinalIgnoreCase);

            if (idNumberChanged || userNameChanged)
            {
                if (isHealthCareWorker)
                {
                    // HCWs must always keep a non-empty username (aligned with ID/passport when that changes).
                    var newUserName = candidateUserName ?? FirstNonEmpty(input?.IdNumber, user.IdNumber, user.UserName);
                    if (string.IsNullOrWhiteSpace(newUserName))
                    {
                        throw new GraphQLException("Username cannot be empty for a health care worker.");
                    }

                    await EnsureUserIdentityIsUniqueAsync(
                        userManager,
                        user.Id,
                        idNumberChanged ? input.IdNumber : null,
                        newUserName);

                    if (idNumberChanged)
                    {
                        user.IdNumber = input.IdNumber;
                    }

                    user.UserName = newUserName.Trim();
                }
                else
                {
                    // Non-HCW users: IdNumber may change independently; UserName is optional.
                    if (idNumberChanged)
                    {
                        await EnsureUserIdentityIsUniqueAsync(
                            userManager,
                            user.Id,
                            input.IdNumber,
                            null);

                        user.IdNumber = input.IdNumber;
                    }

                    if (userNameChanged)
                    {
                        await EnsureUserIdentityIsUniqueAsync(
                            userManager,
                            user.Id,
                            null,
                            candidateUserName);

                        user.UserName = candidateUserName;
                    }
                }
            }

            if (input.IsSouthAfricanCitizen is not null 
                && input.IsSouthAfricanCitizen != user.IsSouthAfricanCitizen)
            {
                user.IsSouthAfricanCitizen = input.IsSouthAfricanCitizen ?? false;
            }

            if (input.VerifiedByHomeAffairs is not null 
                && input.VerifiedByHomeAffairs != user.VerifiedByHomeAffairs)
            {
                user.VerifiedByHomeAffairs = input.VerifiedByHomeAffairs ?? false;
            }

            if (input.DateOfBirth.HasValue
                && input.DateOfBirth.Value.Date != user.DateOfBirth.Date) //avoid time changes
            {
                user.DateOfBirth = input.DateOfBirth.Value.Date;
            }

            if (input.GenderId is not null 
                && input.GenderId != user.GenderId)
            {
                user.GenderId = input.GenderId;
            }

            if (input?.RaceId is not null 
                && input.RaceId != user.RaceId)
            {
                user.RaceId = input.RaceId;
            }

            if (input.LanguageId is not null 
                && input.LanguageId != user.LanguageId)
            {
                user.LanguageId = input.LanguageId;
            }

            if (input.FirstName is not null
                && input.FirstName != user.FirstName)
            {
                user.FirstName = input.FirstName;
                user.FullName = $"{input.FirstName} {user.Surname}"; //use existing surname incase surname unchanged
            }

            if (input.Surname is not null
                && input.Surname != user.Surname)
            {
                user.Surname = input.Surname;
                user.FullName = $"{user.FirstName} {input.Surname}"; //use existing surname incase surname unchanged
            }

            if (!string.IsNullOrWhiteSpace(input.ContactPreference)
                && input.ContactPreference != user.ContactPreference)
            {
                user.ContactPreference = input.ContactPreference;
            }

            if (input.EmergencyContactPhoneNumber != null
                && input.EmergencyContactPhoneNumber != user.EmergencyContactPhoneNumber)
            {
                user.EmergencyContactPhoneNumber = input.EmergencyContactPhoneNumber;
            }

            if (input.EmergencyContactFirstName != null
                && input.EmergencyContactFirstName != user.EmergencyContactFirstName)
            {
                user.EmergencyContactFirstName = input.EmergencyContactFirstName;
            }

            if (input.EmergencyContactSurname != null
                && input.EmergencyContactSurname != user.EmergencyContactSurname)
            {
                user.EmergencyContactSurname = input.EmergencyContactSurname;
            }

            if (input.NextOfKinFirstName != null
                && input.NextOfKinFirstName != user.NextOfKinFirstName)
            {
                user.NextOfKinFirstName = input.NextOfKinFirstName;
            }

            if (input.NextOfKinSurname != null
                && input.NextOfKinSurname != user.NextOfKinSurname)
            {
                user.NextOfKinSurname = input.NextOfKinSurname;
            }

            if (input.NextOfKinContactNumber != null
                && input.NextOfKinContactNumber != user.NextOfKinContactNumber)
            {
                user.NextOfKinContactNumber = input.NextOfKinContactNumber;
            }

            // If userId is null, you're prob. an admin, admins are allowed to log into any tenant. Management.
            user.TenantId = user.TenantId == null ? null : tenantId;

            // If the user changing the email, is different to the user being changed
            // Don't allow changing email address without verification first.
            if (!string.IsNullOrWhiteSpace(input.Email)
                && !string.IsNullOrWhiteSpace(user.Email)
                && user.Email != input.Email
                && user.Id != currentUserId)
            {
                user.PendingEmail = input.Email;
                try
                {
                    var apiUrl = new Uri("https://" + httpContextAccessor.HttpContext.Request.Host.ToString());
                    await securityNotificationManager.RequestVerifyEmailAsync(user, apiUrl);
                }
                catch (Exception exception)
                {
                    logger?.LogError(exception, "Could not send email verification for change of user {userId} email address.", new { userId = user.Id });
                }

                // Set email back to original so that it must first be verified.
                input.Email = user.Email;
            }

            // If the email is different (or will become unconfirmed)
            // and if there's an email to set,
            // and if the user is changing their own email (changes from portal must be verified)
            // allow them to change it without verification
            if (user.Email != input.Email
                && !string.IsNullOrWhiteSpace(input.Email)
                && user.Id == currentUserId)
            {
                user.Email = input.Email;
                user.EmailConfirmed = false;                
            }

            if (!string.IsNullOrWhiteSpace(input.ProfileImageUrl)
                && input.ProfileImageUrl != user.ProfileImageUrl)
            {
                user.ProfileImageUrl = input.ProfileImageUrl;
            }

            user.UpdatedDate = DateTime.UtcNow;
            var updateResult = await userManager.UpdateAsync(user);

            if (!updateResult.Succeeded)
            {
                throw new GraphQLException(updateResult.Errors.First().Description);
            }

            // Send the verification after the new number is saved, otherwise it sends the sms to the old number
            if (sendPhoneNumberVerification)
            {
                try
                {
                    var apiUrl = new Uri("https://" + TenantExecutionContext.Tenant.AdminSiteAddress.ToString());
                    await securityNotificationManager.RequestVerifyCellphoneNumberAsync(user, apiUrl);

                    // revert phone number to old one for verification
                    user.PhoneNumber = userPhoneNumberBeforeChange;
                    await userManager.UpdateAsync(user);
                }
                catch (Exception exception)
                {
                    logger?.LogError(exception, "Could not send cellphone number verification for change of user {userId} cellphone number.", new { userId = user.Id });
                }
            }

            return user;
        }

        private static string replaceIfNotNullOrWhiteSpace(string original, string @new)
        {
            return string.IsNullOrWhiteSpace(@new) ? original : @new;
        }

        private static string FirstNonEmpty(params string[] values)
        {
            if (values is null)
            {
                return null;
            }

            foreach (var value in values)
            {
                if (!string.IsNullOrWhiteSpace(value))
                {
                    return value.Trim();
                }
            }

            return null;
        }

        /// <summary>
        /// Ensures no other user already owns the given ID/passport number or username.
        /// Checks both fields independently so an ID number cannot be reused even when
        /// the other account uses a different username (e.g. email-based admin accounts).
        /// </summary>
        private static async Task EnsureUserIdentityIsUniqueAsync(
            ApplicationUserManager userManager,
            Guid currentUserId,
            string idNumber,
            string userName)
        {
            if (!string.IsNullOrWhiteSpace(userName))
            {
                var existingByUserName = await userManager.FindByNameAsync(userName.Trim());
                if (existingByUserName is not null && existingByUserName.Id != currentUserId)
                {
                    throw new GraphQLException(GetUserNameCollisionMessage(userName, idNumber));
                }
            }

            if (!string.IsNullOrWhiteSpace(idNumber))
            {
                var normalizedIdNumber = idNumber.Trim().ToLowerInvariant();
                var idNumberInUse = userManager.Users.Any(u =>
                    u.Id != currentUserId
                    && u.IdNumber != null
                    && u.IdNumber.ToLower() == normalizedIdNumber);

                if (idNumberInUse)
                {
                    throw new GraphQLException("A user already exists with this ID number or passport number.");
                }
            }
        }

        /// <summary>
        /// Maps a username collision to a user-facing message.
        /// Usernames are typically an ID/passport (CHW/team lead) or an email (admin).
        /// </summary>
        private static string GetUserNameCollisionMessage(string userName, string idNumber)
        {
            var trimmedUserName = userName.Trim();

            if (!string.IsNullOrWhiteSpace(idNumber)
                && string.Equals(trimmedUserName, idNumber.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                return "A user already exists with this ID number or passport number.";
            }

            if (trimmedUserName.Contains('@'))
            {
                return "A user already exists with this email.";
            }

            return "A user already exists with these details.";
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.Delete)]
        public async Task<bool> DeleteUser(
          [Service] IHttpContextAccessor httpContextAccessor,
          IGenericRepositoryFactory repoFactory,
          [Service] IPointsEngineService pointsEngineService,
          ApplicationUserManager userManager,
          string id)
        {
            var user = await userManager.FindByIdAsync(id);
            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;

            if (user == default(ApplicationUser))
            {
                return false;
            }

            // Don't let normal users disable admins...
            var isAdmin = await userManager.IsInRoleAsync(user, Roles.ADMINISTRATOR);
            
            if (isAdmin)
            {
                var currentUser = await userManager.FindByIdAsync(currentUserId.ToString());
                var isAlsoAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR);
                var isSuperAdmin = await userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR);

                if (!isSuperAdmin && !isAlsoAdmin)
                {
                    throw new GraphQLException("You may not disable an administrator.");
                }
            }

            user.LockoutEnabled = true;
            user.LockoutEnd = DateTime.MaxValue;
            user.IsActive = false;
            user.UpdatedDate = DateTime.UtcNow;

            var updateResult = await userManager.UpdateAsync(user);

            return updateResult.Succeeded;
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.Delete)]
        public async Task<BulkDeactivateResult> BulkDeleteUser(
          [Service] IHttpContextAccessor httpContextAccessor,
          [Service] ILogger<UserMutationExtension> _logger,
          IGenericRepositoryFactory repoFactory,
          [Service] IPointsEngineService pointsEngineService,
          ApplicationUserManager userManager,
          List<string> ids)
        {
            if (!httpContextAccessor.HttpContext.IsInRole(new[] { Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update user data.");
            }

            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;
            var currentUser = await userManager.FindByIdAsync(currentUserId.ToString());
            bool? executorIsSuperAdmin = null;

            if (ids is null || ids.Count == 0)
            {
                return new BulkDeactivateResult();
            }

            var guidIds = ids.Select(x => Guid.Parse(x)).ToList();
            var users = userManager.Users.Where(u => guidIds.Contains(u.Id)).ToList();
            
            if (users is null || users.Count == 0)
            {
                return new BulkDeactivateResult();
            }
            
            var success = new List<string>();
            var failed = new List<string>();

            foreach (var user in users)
            {
                // Don't let normal users disable admins...
                var isAdmin = await userManager.IsInRoleAsync(user, Roles.ADMINISTRATOR);
                if (isAdmin)
                {
                    if (executorIsSuperAdmin == null)
                    {
                        executorIsSuperAdmin = await userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR);
                    }
                    if (!executorIsSuperAdmin.GetValueOrDefault(false))
                    {
                        failed.Add(user.Id.ToString());
                        continue;
                    }
                }

                user.LockoutEnabled = true;
                user.LockoutEnd = DateTime.MaxValue;
                user.IsActive = false;
                user.UpdatedDate = DateTime.UtcNow;

                var updateResult = await userManager.UpdateAsync(user);
                
                if (updateResult.Succeeded)
                {
                    // Remove any roles
                    var roles = userManager.GetRolesAsync(user).Result;
                    foreach (var role in roles)
                    {
                        _logger.LogInformation("Roles: Remove {0} from user {1} by {2} [UserMutationExtension.BulkDeleteUser]", role, user.Id, currentUserId);
                        var result = userManager.RemoveFromRoleAsync(user, role).Result;
                    }

                    success.Add(user.Id.ToString());
                } else
                {
                    failed.Add(user.Id.ToString());
                }
            }

            return new BulkDeactivateResult() { Failed = failed, Success = success };
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.Create)]
        public async Task<bool> BulkReactivateUsers(
            [Service] IHttpContextAccessor httpContextAccessor,
            IGenericRepositoryFactory repoFactory,
            ApplicationUserManager userManager,
            List<Guid> userIds)
        {
            if (userIds == null || userIds.Count == 0)
                return true;

            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;
            var hcwRepo = repoFactory.CreateRepository<HealthCareWorker>(userContext: currentUserId);
            var teamLeadRepo = repoFactory.CreateRepository<TeamLead>(userContext: currentUserId);

            var users = userManager.Users.Where(u => userIds.Contains(u.Id)).ToList();

            // Batch-fetch related records to avoid N+1 queries
            var hcwsByUserId = hcwRepo.GetAll()
                .Where(h => h.UserId.HasValue && userIds.Contains(h.UserId.Value))
                .ToDictionary(h => h.UserId.Value);

            var teamLeadsByUserId = teamLeadRepo.GetAll()
                .Where(t => t.UserId.HasValue && userIds.Contains(t.UserId.Value))
                .ToDictionary(t => t.UserId.Value);

            foreach (var user in users)
            {
                user.LockoutEnabled = false;
                user.LockoutEnd = DateTime.UtcNow;
                user.IsActive = true;
                await userManager.UpdateAsync(user);

                if (hcwsByUserId.TryGetValue(user.Id, out var hcw))
                {
                    hcw.IsActive = true;
                    hcwRepo.Update(hcw);
                    await userManager.AddToRoleAsync(user, RolesGG.HEALTH_CARE_WORKER);
                }

                if (teamLeadsByUserId.TryGetValue(user.Id, out var teamLead))
                {
                    teamLead.IsActive = true;
                    teamLeadRepo.Update(teamLead);
                    await userManager.AddToRoleAsync(user, RolesGG.TEAM_LEAD);
                }
            }

            return true;
        }

        // TODO: Shouldn't we check Hierarchy here?
        // TODO: Should a user be able to reset another user's password?
        [Permission(PermissionGroups.USER, GraphActionEnum.Update)]
        public async Task<bool> ResetUserPassword(
          ApplicationUserManager userManager,
          [Service] IHttpContextAccessor httpContextAccessor,
          [Service] SecurityNotificationManager securityNotificationManager,
          string id,
          string newPassword)
        {
            var user = await userManager.FindByIdAsync(id);
            user.UpdatedDate = DateTime.UtcNow;

            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;
            var currentUser = await userManager.FindByIdAsync(currentUserId.ToString());
            var currentUserIsAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR)
                || await userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR);

            // Don't let non-admins reset admin passwords
            var isAdmin = await userManager.IsInRoleAsync(user, Roles.ADMINISTRATOR);
            if (isAdmin && !currentUserIsAdmin)
            {
                throw new GraphQLException("You are not authorized to reset an administrator's password.");
            }

            // Caller must be the user themselves, an admin, or have hierarchy authority
            if (user.Id != currentUserId && !currentUserIsAdmin)
            {
                throw new GraphQLException("You are not authorized to reset this user's password.");
            }

            var passwordToken = await userManager.GeneratePasswordResetTokenAsync(user);
            var updatedPassword = await userManager.ResetPasswordAsync(user, passwordToken, newPassword);

            if (!updatedPassword.Succeeded)
            {
                // Send notification to Super Admin
                await securityNotificationManager.SendAdminPasswordChangedMessageAsync(user);
            }
            return updatedPassword.Succeeded;
        }
    }
}
