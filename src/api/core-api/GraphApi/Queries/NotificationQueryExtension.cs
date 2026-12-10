using EcdLink.Api.CoreApi.GraphApi.Models;
using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.ContentManagement.Repositories;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Data;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Queries
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class NotificationQueryExtension
    {
        public NotificationQueryExtension()
        {
        }

        [UseSorting]        
        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.View)]
        public List<Notification> GetAllNotifications(
            [Service] IHttpContextAccessor contextAccessor,
            [Service] ApplicationUserManager userManager,
            [Service] INotificationService notificationService,
            [Service] ContentManagementRepository contentRepo,
            [Service] ILocaleService<Language> localeService,
            IGenericRepositoryFactory repoFactory,
            string userId, bool inApp = true, string protocol = "")
        {
            List<Notification> notifications = new List<Notification>();
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var dbRepo = repoFactory.CreateRepository<MessageLog>(userContext: uId);
            var templateRepo = repoFactory.CreateGenericRepository<MessageTemplate>(userContext: uId);
            List<MessageLog> logs = new List<MessageLog>();

            ApplicationUser user = userManager.FindByIdAsync(userId).Result;
            var isUserAdmin = userManager.IsInRoleAsync(user, Roles.ADMINISTRATOR).Result || userManager.IsInRoleAsync(user, Roles.SUPER_ADMINISTRATOR).Result;
            var isCHW = userManager.IsInRoleAsync(user, RolesGG.HEALTH_CARE_WORKER).Result;
            var isTeamLead = userManager.IsInRoleAsync(user, RolesGG.TEAM_LEAD).Result;

            //even if there are no logs for the user specifically there might be notifications for the usertype
            if (user != null)
            {
                List<MessageLog> typeLogs = new List<MessageLog>();
                if (isUserAdmin)
                {
                    typeLogs.AddRange(dbRepo.GetAll().Where(x => x.IsActive && x.ToGroups == "Role:admin").Include(x => x.MessageTemplate).ToList());
                }
                if (isTeamLead)
                {
                    typeLogs.AddRange(dbRepo.GetAll().Where(x => x.IsActive && x.ToGroups == "Role:team_lead").Include(x => x.MessageTemplate).ToList());
                }
                if (isCHW) 
                {
                    typeLogs.AddRange(dbRepo.GetAll().Where(x => x.IsActive && x.ToGroups == "Role:chw").Include(x => x.MessageTemplate).ToList());
                }

                 //catch all
                typeLogs.AddRange(dbRepo.GetAll().Where(x => x.IsActive && x.ToGroups == ("Role:allUsers")).Include(x => x.MessageTemplate).ToList());

                //TODO: check regions and provinces etc as well
                
                //altertypelogs first by repllacing tags
                List<TagsReplacements> replacements = new List<TagsReplacements>();                
                foreach (var item in typeLogs)
                {
                    //replace any mapped values in the message that is addressed to the group. -  applicationName ,organisationName, firstName are the basics that gets replaced automatically
                    MessageTemplateText templateItem = notificationService.RemapFields(item.MessageTemplate, user, replacements);
                    item.Message = templateItem.Message;
                    item.Subject = templateItem.Subject;
                    item.CTAText = templateItem.CTAText;
                    item.CTA = templateItem.CTA;
                    item.Action = templateItem.Action;

                    logs.Add(item);
                }
            }

            logs.AddRange(dbRepo.GetAll().Where(x => x.To == userId && x.IsActive == true).OrderByDescending(x => x.MessageDate).ToList());
          
            DateTime today = DateTime.Today;
            var protocols = new List<string>() { "push", "hub" };

            if (isUserAdmin)
            {
                protocols = new List<string>() { "portal" };
                if (isTeamLead)
                {
                    protocols = new List<string>() { "push", "portal" };
                }
            }

            logs = logs.Where(y => y.IsActive 
                                && (!y.MessageEndDate.HasValue || (y.MessageEndDate.HasValue && y.MessageEndDate.Value > today.Date)) 
                                && y.MessageDate.Value.Date <= today
                                && (protocols.Contains(y.MessageProtocol.ToLower()))).OrderByDescending(x => x.MessageDate).ToList();

            if (isUserAdmin) {
                logs = logs.Where(x => !x.ReadDate.HasValue).ToList();
            }
           
            if (!string.IsNullOrWhiteSpace(protocol))
            {
                logs = logs.Where(y => y.MessageProtocol.ToLower() == protocol).ToList();
            }

            // "Add a topic" notifications would otherwise sit until their natural expiry on the 8th of
            // the month - dismiss them as soon as a topic has been added for the month they reference.
            var topicNotifications = logs.Where(x => x.MessageTemplateType == TemplateTypeConstants.NextMonthMeetingTopicNotAdded && x.MessageEndDate.HasValue).ToList();
            if (topicNotifications.Any())
            {
                var languageId = localeService.GetLocale("en-za")?.Id ?? Guid.Empty;
                foreach (var topicNotification in topicNotifications)
                {
                    var monthTitle = topicNotification.MessageEndDate.Value.ToString("MMMM yyyy");
                    if (contentRepo.GetByValueKey("Topic", "title", monthTitle, languageId).Any())
                    {
                        notificationService.DisableNotification(topicNotification.Id.ToString()).Wait();
                        logs.Remove(topicNotification);
                    }
                }
            }

            foreach (var item in logs)
            {
                var template = templateRepo.GetAll().Where(x => string.Equals(x.TemplateType, item.MessageTemplateType)).FirstOrDefault();
                string toGroups = "";
                if (item.ToGroups != null)
                {
                    toGroups = item.ToGroups.Replace("Region:", "").Replace("Province:", "").Replace("Role:", ""); //Clean out group text for display
                }
                notifications.Add(new Notification() { From = item.From, 
                    FromUserId = item.FromUserId, Id = item.Id,
                    Message = item.Message, 
                    MessageProtocol = item.MessageProtocol, 
                    To = item.To,
                    SentByUserId = item.SentByUserId, 
                    Subject = item.Subject, 
                    MessageTemplateType = item.MessageTemplateType, 
                    MessageTemplate = template, 
                    CTA = item.CTA, 
                    CTAText = item.CTAText, 
                    MessageDate = item.MessageDate, 
                    MessageEndDate = item.MessageEndDate,
                    Status = item.Status, ToGroups = item.ToGroups, 
                    ReadDate = item.ReadDate, 
                    Ordering = template.Ordering, 
                    Action = item.Action,
                    GroupingId = item.GroupingId,
                    RelatedEntities = item.MessageLogRelatedTos.Select(x => new RelatedEntity(x.RelatedEntityId, x.EntityType)).ToList(),
                });

            }

            return notifications;
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.View)]
        public List<MessageTemplate> GetAllTemplates(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory, string templateId)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var dbRepo = repoFactory.CreateGenericRepository<MessageTemplate>(userContext: uId);
            List<MessageTemplate> templates = dbRepo.GetAll().ToList();
            if (templateId != null)
                templates.Where(x => x.Id == Guid.Parse(templateId));
            return templates;
        }

        [Permission(PermissionGroups.GENERAL, GraphActionEnum.View)]
        public List<WardModel> GetAllWards(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var dbRepo = repoFactory.CreateGenericRepository<SiteAddress>(userContext: uId);
            return dbRepo.GetAll().Where(x => x.Ward != null && x.Ward != "").Select(x => new WardModel() { ProvinceId = x.Ward, Ward = x.Ward}).Distinct().OrderBy(x => x.Ward).ToList();
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.View)]
        public List<MessageLogModel> GetAllMessageLogsForAdmin(
            [Service] IDbContextFactory<AuthenticationDbContext> dbContextFactory,
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            string userId,
            List<string> roleIds,
            string status,
            DateTime? startDate,
            DateTime? endDate)
        {
            var tenantId = TenantExecutionContext.Tenant.Id;
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var dbRepo = repoFactory.CreateGenericRepository<MessageLog>(userContext: uId);
            AuthenticationDbContext context = dbContextFactory.CreateDbContext();

            List<MessageLogModel> messages = new List<MessageLogModel>();
            List<MessageLog> messageRecords = new List<MessageLog>();

            if (roleIds.Count != 0)
            {
                var isCHW = roleIds.FindIndex(x => x == "chw") != -1;
                var isTeamLead = roleIds.FindIndex(x => x == "team_lead") != -1;

                if (isCHW)
                {
                    messageRecords.AddRange(
                        (from message in context.MessageLogs.Where(x => x.SentByUserId.ToString() == userId && x.MessageProtocol == "push" && x.MessageTemplateType == "generic-message" && x.IsActive == true)
                            join chw in context.HealthCareWorkers.Where(x => x.IsActive == true) on message.To equals chw.UserId.ToString()
                            where message.ToGroups.Contains("chw")
                            select new MessageLog() { Id = message.Id, Message = message.Message, Subject = message.Subject, ToGroups = message.ToGroups, MessageDate = message.MessageDate, Status = message.Status })
                            .OrderByDescending(x => x.MessageDate).Distinct().ToList()
                        );
                }
                if (isTeamLead)
                {
                    messageRecords.AddRange(
                        (from message in context.MessageLogs.Where(x => x.SentByUserId.ToString() == userId && x.MessageProtocol == "push" && x.MessageTemplateType == "generic-message" && x.IsActive == true)
                         join teamLead in context.TeamLead.Where(x => x.IsActive == true) on message.To equals teamLead.UserId.ToString()
                         where message.ToGroups.Contains("team_lead")
                         select new MessageLog() { Id = message.Id, Message = message.Message, Subject = message.Subject, ToGroups = message.ToGroups, MessageDate = message.MessageDate, Status = message.Status })
                            .OrderByDescending(x => x.MessageDate).Distinct().ToList()
                        );
                }
            }
            else
            {
                messageRecords = dbRepo.GetAll()
                                       .Where(x => x.SentByUserId.ToString() == userId && x.MessageProtocol == "push" && x.MessageTemplateType == "generic-message" && x.IsActive == true)
                                       .Select(x => new MessageLog() { Id = x.Id, Message = x.Message, Subject = x.Subject, ToGroups = x.ToGroups, MessageDate = x.MessageDate, Status = x.Status })
                                       .Distinct().ToList();
            }
               
            if (status != "")
            {
                messageRecords = (status == "scheduled" ? messageRecords.Where(x => x.MessageDate >= DateTime.Now).ToList() : messageRecords.Where(x => x.MessageDate <= DateTime.Now).OrderByDescending(x => x.MessageDate).Distinct().ToList());
            } 
            if (startDate != null) 
            {
                messageRecords = messageRecords.Where(x => x.MessageDate >= startDate.Value).OrderByDescending(x => x.MessageDate).Distinct().ToList();
            } 
            if (endDate != null)
            {
                messageRecords = messageRecords.Where(x => x.MessageDate <= endDate.Value).OrderByDescending(x => x.MessageDate).Distinct().ToList();
            }
            var filteredMessages = messageRecords.Select(x => new { x.Message, x.Subject, x.ToGroups, x.MessageDate, x.Status }).OrderByDescending(x => x.MessageDate).Distinct().ToList();
            
            MessageLogModel toGroupsItems = new MessageLogModel();
            foreach (var item in filteredMessages)
            {
                toGroupsItems = notificationService.RetrieveToGroupItems(item.ToGroups);                
                messages.Add(new MessageLogModel()
                {
                    Message = item.Message,
                    Subject = item.Subject,
                    MessageDate = (System.DateTime)item.MessageDate,
                    ToGroups = item.ToGroups,
                    Status = item.Status,
                    ProvinceId = toGroupsItems.ProvinceId,
                    WardName = toGroupsItems.WardName,
                    DistrictId = toGroupsItems.DistrictId,
                    RoleIds = toGroupsItems.RoleIds,
                    RoleNames = toGroupsItems.RoleNames,
                    MessageLogIds = messageRecords.Where(x => x.Message == item.Message &&
                                                            x.Subject == item.Subject &&
                                                            x.MessageDate == (System.DateTime)item.MessageDate &&
                                                            x.ToGroups == item.ToGroups).Select(x => x.Id).ToList()
                });
            }
            return messages;
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.View)]
        public List<Notification> GetAllMessageLogsForTeamLead(
            [Service] IDbContextFactory<AuthenticationDbContext> dbContextFactory,
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            Guid userId)
        {
            var tenantId = TenantExecutionContext.Tenant.Id;
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var clinicTLRepo = repoFactory.CreateGenericRepository<ClinicTeamLead>(userContext: uId);
            var messageRepo = repoFactory.CreateGenericRepository<MessageLog>(userContext: uId);
            AuthenticationDbContext context = dbContextFactory.CreateDbContext();

            List<Notification> messageRecords = new List<Notification>();
            var linkedClinicIds = clinicTLRepo.GetAll().Where(x => x.TeamLead.UserId == userId && x.IsActive).Select(x => x.ClinicId).ToList();

            if (linkedClinicIds.Any()) 
            { 
                // Get all health care workers linked to same clinics as team lead
                messageRecords.AddRange(
                (from message in context.MessageLogs.Where(x => x.MessageProtocol == "portal" && x.IsActive == true && x.ReadDate == null)
                 join messageTemplate in context.MessageTemplates.Where(x => x.IsActive) on message.MessageTemplateType equals messageTemplate.TemplateType
                 join chw in context.HealthCareWorkers.Where(x => x.IsActive == true && x.ClinicId.HasValue && linkedClinicIds.Contains((Guid)x.ClinicId)) on message.To equals chw.UserId.ToString()
                    select new Notification() { 
                        Id = message.Id,
                        From = message.From,
                        FromUserId = message.FromUserId,
                        Message = message.Message,
                        MessageProtocol = message.MessageProtocol,
                        To = message.To,
                        SentByUserId = message.SentByUserId,
                        Subject = message.Subject,
                        MessageTemplateType = message.MessageTemplateType,
                        MessageTemplate = messageTemplate,
                        CTA = message.CTA,
                        CTAText = message.CTAText,
                        MessageDate = message.MessageDate,
                        MessageEndDate = message.MessageEndDate,
                        Status = message.Status,
                        ToGroups = message.ToGroups,
                        ReadDate = message.ReadDate,
                        Action = message.Action,
                        GroupingId = message.GroupingId,
                        RelatedEntities = message.MessageLogRelatedTos.Select(x => new RelatedEntity(x.RelatedEntityId, x.EntityType)).ToList()
                    })
                    .OrderByDescending(x => x.MessageDate).ToList()
                );
            }

            // Retrieve messages linked to team lead
            var today = DateTime.Now; 
            messageRecords.AddRange(messageRepo.GetAll()
                .Where(x => x.To == userId.ToString() 
                        && (x.MessageProtocol == "portal" || x.MessageProtocol == "push") 
                        && x.ReadDate == null 
                        && x.IsActive == true
                        && x.MessageDate <= today)
               .Select(message => new Notification()
               {
                   Id = message.Id,
                   From = message.From,
                   FromUserId = message.FromUserId,
                   Message = message.Message,
                   MessageProtocol = message.MessageProtocol,
                   To = message.To,
                   SentByUserId = message.SentByUserId,
                   Subject = message.Subject,
                   MessageTemplateType = message.MessageTemplateType,
                   CTA = message.CTA,
                   CTAText = message.CTAText,
                   MessageDate = message.MessageDate,
                   MessageEndDate = message.MessageEndDate,
                   Status = message.Status,
                   ToGroups = message.ToGroups,
                   ReadDate = message.ReadDate,
                   Action = message.Action,
                   GroupingId = message.GroupingId,
                   RelatedEntities = message.MessageLogRelatedTos.Select(x => new RelatedEntity(x.RelatedEntityId, x.EntityType)).ToList()
               })
                .OrderByDescending(x => x.MessageDate)
                .ToList());

            return messageRecords;
        }

        [Permission(PermissionGroups.NOTIFICATION, GraphActionEnum.View)]
        public int GetUserCountForMessageCriteria([Service] IDbContextFactory<AuthenticationDbContext> dbContextFactory,
                                                  [Service] IHttpContextAccessor contextAccessor,
                                                  IGenericRepositoryFactory repoFactory,
                                                  string provinceId,
                                                  string districtId,
                                                  string wardName,
                                                  List<string> roleIds)
        {
            var count = 0;
            var tenantId = TenantExecutionContext.Tenant.Id;
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var teamLeadRepo = repoFactory.CreateGenericRepository<TeamLead>(userContext: uId);
            var hcwRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: uId);

            List<Guid> userIds = new List<Guid>();
            List<Guid> messageUserIds = new List<Guid>();

            if (roleIds.Count == 0)
            {
                return count;
            }

            var isCHW = roleIds.FindIndex(x => x == "chw") != -1;
            var isTeamLead = roleIds.FindIndex(x => x == "team_lead") != -1;

            if (isCHW)
            {
                userIds.AddRange(hcwRepo.GetAll().Where(x => x.IsActive == true).Select(x => x.UserId.Value).Distinct().ToList());
            }
            if (isTeamLead)
            {
                userIds.AddRange(teamLeadRepo.GetAll().Where(x => x.IsActive == true).Select(x => x.UserId.Value).Distinct().ToList());
            }

            // Currently we don't have districts in the system, but this will change after the development in December 23      
            count = userIds.Count();
    
            return count;
        }
        
    }
}
