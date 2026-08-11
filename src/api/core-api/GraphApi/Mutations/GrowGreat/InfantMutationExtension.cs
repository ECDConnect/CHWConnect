using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Visits;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;
using ECDLink.Security.Extensions;

namespace EcdLink.Api.CoreApi.GraphApi.Mutations.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Mutation)]
    public class InfantMutationExtension
    {
        [Permission(PermissionGroups.INFANT, GraphActionEnum.Create)]
        public async Task<Infant> AddInfant([Service] IHttpContextAccessor contextAccessor, [Service] InfantManager infantManager, InfantModel input, List<MotherChildVisitModel> clientVisits)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update infant data.");
            }

            var infant = await infantManager.AddInfantAsync(input, clientVisits);
            infantManager.CheckForDuplicateNotification(infant);
            return infant;
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.Update)]
        public Infant UpdateInfant(
            [Service] IHttpContextAccessor contextAccessor, 
            [Service] InfantManager infantManager,
            string id,
            InfantModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update infant data.");
            }

            return infantManager.UpdateInfant(Guid.Parse(id), input);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.Update)]
        public Infant UpdateInfantCaregiverContactDetails([Service] IHttpContextAccessor contextAccessor, [Service] InfantManager infantManager, string id, InfantModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update infant data.");
            }

            return infantManager.UpdateInfantCaregiverContactDetails(Guid.Parse(id), input);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.Update)]
        public Infant UpdateInfantCaregiverAddress([Service] IHttpContextAccessor contextAccessor, [Service] InfantManager infantManager, string id, InfantModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update infant data.");
            }

            return infantManager.UpdateInfantCaregiverAddress(Guid.Parse(id), input);
        }

        [Permission(PermissionGroups.INFANT, GraphActionEnum.Update)]
        public Infant UpdateInfantCaregiver([Service] IHttpContextAccessor contextAccessor, [Service] InfantManager infantManager, string infantId, InfantModel input)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update infant data.");
            }

            return infantManager.UpdateInfantCaregiver(Guid.Parse(infantId), input);
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.Update)]
        public bool SyncInfantVisits(
            [Service] AuthenticationDbContext dbContext,
            [Service] VisitDataStatusManager visitDataStatusManager,
            [Service] IHttpContextAccessor contextAccessor,
            List<VisitSyncModel> clientVisits)
        {
            if (!contextAccessor.HttpContext.IsInRole(new[] { RolesGG.HEALTH_CARE_WORKER, Roles.ADMINISTRATOR }))
            {
                throw new UnauthorizedAccessException("You do not have permission to update infant data.");
            }

            var userId = contextAccessor.HttpContext.GetUser().Id.ToString();

            if (clientVisits == null || !clientVisits.Any())
                return true;

            // Get all client visit IDs
            var clientVisitIds = clientVisits.Select(x => x.Id).ToHashSet();

            // Load existing visits with their VisitData (answers) to enable proper sync
            var existingVisits = dbContext.Visits
                .Include(x => x.VisitData) // Critical: load answers for comparison
                .Where(v => clientVisitIds.Contains(v.Id))
                .ToDictionary(v => v.Id);

            var visitsToAdd = new List<Visit>();
            var visitsToUpdate = new List<Visit>();
            var visitsWithAnswers = new List<Visit>();

            foreach (var clientVisit in clientVisits)
            {
                if (existingVisits.TryGetValue(clientVisit.Id, out var serverVisit))
                {
                    // === UPDATE EXISTING VISIT ===
                    UpdateVisitFromClient(clientVisit, serverVisit);
                    visitsToUpdate.Add(serverVisit);

                    // === SYNC VISIT ANSWERS (VisitData) ===
                    if (clientVisit.VisitAnswers.Any() && SyncVisitAnswers(dbContext, serverVisit, clientVisit.VisitAnswers, userId))
                    {
                        visitsWithAnswers.Add(serverVisit);
                        
                    }
                    
                }
                else
                {
                    // === INSERT NEW VISIT ===
                    var newVisit = new Visit
                    {
                        Id = clientVisit.Id,
                        InfantId = ParseUUID(clientVisit.ClientId),
                        DueDate = ParseIsoDate(clientVisit.DueDate),
                        ActualVisitDate = ParseIsoDate(clientVisit?.ActualVisitDate),
                        Attended = clientVisit.Attended,
                        IsCancelled = clientVisit.IsCancelled,
                        StartedDate = ParseIsoDate(clientVisit.StartedDate),
                        PlannedVisitDate = (DateTime)ParseIsoDate(clientVisit.PlannedVisitDate),
                        Comment = clientVisit.Comment,
                        LinkedVisitId = ParseUUID(clientVisit.LinkedVisitId),
                        VisitTypeId = (Guid)ParseUUID(clientVisit?.VisitType?.Id),
                        EventId = ParseUUID(clientVisit.EventId),
                        InsertedDate = (DateTime)ParseIsoDate(clientVisit.InsertedDate),
                        UpdatedBy = userId,
                        Risk = "normal",
                        TenantId = TenantExecutionContext.Tenant.Id
                    };

                    visitsToAdd.Add(newVisit);

                    // Add answers for new visit
                    if (clientVisit.VisitAnswers?.Any() == true)
                    {
                        var newAnswers = clientVisit.VisitAnswers.Select(a => new VisitData
                        {
                            Id = a.Id,
                            VisitId = newVisit.Id,
                            VisitName = a.VisitName,
                            VisitSection = a.VisitSection,
                            Question = a.Question,
                            QuestionAnswer = a.QuestionAnswer,
                            TenantId = TenantExecutionContext.Tenant.Id,
                            InsertedDate = (DateTime)ParseIsoDate(a.InsertedDate),
                            UpdatedBy = userId,
                        }).ToList();

                        visitsWithAnswers.Add(newVisit);

                        dbContext.VisitData.AddRange(newAnswers);
                    }
                }
            }

            // Bulk operations
            if (visitsToAdd.Any())
                dbContext.Visits.AddRange(visitsToAdd);
                    
            if (visitsToUpdate.Any())
                dbContext.Visits.UpdateRange(visitsToUpdate);

            dbContext.SaveChanges();

            // manage answers if available
            if (visitsWithAnswers.Any())
            {
                foreach (var visit in visitsWithAnswers)
                {
                    _ = visitDataStatusManager.ManageVisitDataStatus(
                        visit.InfantId.ToString(),
                        Constants.GGSettings.client_child,
                        visit);
                }
            }
            
            return true;
        }

        // Helper: Update visit fields
        private void UpdateVisitFromClient(VisitSyncModel client, Visit server)
        {
            server.InfantId = ParseUUID(client.ClientId);
            server.DueDate = ParseIsoDate(client.DueDate);
            server.ActualVisitDate = ParseIsoDate(client.ActualVisitDate);
            server.Attended = client.Attended;
            server.IsCancelled = client.IsCancelled;
            server.StartedDate = ParseIsoDate(client.StartedDate);
            server.PlannedVisitDate = (DateTime)ParseIsoDate(client.PlannedVisitDate);
            server.Comment = client.Comment;
            server.LinkedVisitId = ParseUUID(client.LinkedVisitId);
            server.VisitTypeId = (Guid)ParseUUID(client.VisitType.Id);
            server.EventId = ParseUUID(client.EventId);
            server.UpdatedDate = DateTime.Now; 
        }

        private static DateTime? ParseIsoDate(string dateString)
        {
            if (string.IsNullOrWhiteSpace(dateString))
                return null;

            return DateTime.TryParse(dateString, CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt)
                ? dt
                : null;
        }

        private static Guid? ParseUUID(string uuid)
        {
            if (string.IsNullOrWhiteSpace(uuid))
                return null;

            return new Guid(uuid);
        }

        private bool SyncVisitAnswers(AuthenticationDbContext dbContext, 
                                      Visit serverVisit, 
                                      List<VisitAnswersSyncModel> clientAnswers,
                                      String updatedBy)
        {
            if (clientAnswers == null || !clientAnswers.Any())
                return false;

            bool shouldManageStatus = false;

            foreach (var clientAnswer in clientAnswers)
            {
                // Try to find if this answer already exists
                var existing = dbContext.VisitData
                    .FirstOrDefault(vd => vd.Id == clientAnswer.Id);

                if (existing != null)
                {
                    // // Update existing entity (EF will track changes automatically)
                    // existing.VisitId        = serverVisit.Id;
                    // existing.VisitName      = clientAnswer.VisitName;
                    // existing.VisitSection   = clientAnswer.VisitSection;
                    // existing.Question       = clientAnswer.Question;
                    // existing.QuestionAnswer = clientAnswer.QuestionAnswer;
                    shouldManageStatus = true;
                }
                else
                {
                    // Truly new → add it
                    dbContext.VisitData.Add(new VisitData
                    {
                        Id              = clientAnswer.Id,
                        VisitId         = serverVisit.Id,
                        VisitName       = clientAnswer.VisitName,
                        VisitSection    = clientAnswer.VisitSection,
                        Question        = clientAnswer.Question,
                        QuestionAnswer  = clientAnswer.QuestionAnswer,
                        InsertedDate    = (DateTime)ParseIsoDate(clientAnswer.InsertedDate),
                        TenantId        = TenantExecutionContext.Tenant.Id,
                        UpdatedBy       = updatedBy
                    });

                    shouldManageStatus = true;
                }
            }
            return shouldManageStatus;
        }
    }
}
