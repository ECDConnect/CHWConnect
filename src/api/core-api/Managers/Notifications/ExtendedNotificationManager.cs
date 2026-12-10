using ECDLink.Abstractrions.Constants;
using ECDLink.Abstractrions.Notifications;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Managers;
using HotChocolate;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Managers.Notifications
{
    public class ExtendedNotificationManager
    {
        private INotificationProviderFactory<ApplicationUser> _notificationProviderFactory;

        public ExtendedNotificationManager(INotificationProviderFactory<ApplicationUser> notificationProviderFactory)
        {
            _notificationProviderFactory = notificationProviderFactory;
        }

        public async Task<bool> SendGGWalkthroughNotificationNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId)
        {
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGWalkthroughNotificationInfant, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Blue, new List<TagsReplacements>(), null, false, true, null, null);
        }

        public async Task<bool> SendGGChildMUACNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string childFirstName, string infantUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "ChildFirstName",
                ReplacementValue = childFirstName
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "infantId",
                ReplacementValue = infantUserId
            });
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGChildMUAC, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGChildGrowthIssueNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string childFirstName, string mothername,string infantUserId, string growthIssue, Guid referralId)
        {
           List<TagsReplacements> replacements = new List<TagsReplacements>();
                    replacements.Add(new TagsReplacements()
                    {
                        FindValue = "ChildFirstName",
                        ReplacementValue = childFirstName
                    });
                    replacements.Add(new TagsReplacements()
                    {
                        FindValue = "CaregiverFirstName",
                        ReplacementValue = mothername
                    });
                    replacements.Add(new TagsReplacements()
                    {
                        FindValue = "infantId",
                        ReplacementValue = infantUserId
                    });
                    replacements.Add(new TagsReplacements()
                    {
                        FindValue = "GrowthIssue",
                        ReplacementValue = growthIssue
                    });
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGChildGrowthIssue, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }
        public async Task<bool> SendGGReferralDangerSignsInfantNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string firstName, string dangerSignsList, string infantUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "FirstName",
                ReplacementValue = firstName
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "infantId",
                ReplacementValue = infantUserId
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "DangerSignsList",
                ReplacementValue = dangerSignsList
            });
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGReferralDangerSignsInfant, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

         public async Task<bool> SendGGReferralDangerSignsMotherNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string firstName, string dangerSignsList, string motherUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "FirstName",
                ReplacementValue = firstName
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "motherId",
                ReplacementValue = motherUserId
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "DangerSignsList",
                ReplacementValue = dangerSignsList
            });
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGReferralDangerSignsMother, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

         public async Task<bool> SendGGRedAlertMaternalDistressNotificationMother(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string clientFirstName, string motherUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "ClientFirstName",
                    ReplacementValue = clientFirstName
                });
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "motherId",
                    ReplacementValue = motherUserId
                });
                var userToSend = userManager.FindByIdAsync(userId).Result;

            return await notificationService.SendNotificationAsync(null, 
                TemplateTypeConstants.GGRedAlertMaternalDistressMother, 
                DateTime.Now.Date, 
                userToSend,
                "", 
                MessageStatusConstants.Red, 
                replacements,
                null, 
                false, 
                true, 
                null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

         public async Task<bool> SendGGRedAlertMaternalDistressNotificationInfant(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string clientFirstName, string infantUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "ClientFirstName",
                    ReplacementValue = clientFirstName
                });
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "infantId",
                    ReplacementValue = infantUserId
                });
                var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGRedAlertMaternalDistressInfant, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGChildMUACMalnutritionNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string childFirstName, string infantUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "ChildFirstName",
                ReplacementValue = childFirstName
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "infantId",
                ReplacementValue = infantUserId
            });
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGChildMUACMalnutrition, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGPortalCHWMaternalDistressNotificationMother(
            [Service] ApplicationUserManager userManager,
            [Service] INotificationService notificationService, string hcwUserId, Mother mother)
        {
            var userToSend = userManager.FindByIdAsync(hcwUserId).Result;

            List<TagsReplacements> replacements = new List<TagsReplacements>()
            {
                new TagsReplacements()
                {
                    FindValue = "CHWFirstName",
                    ReplacementValue = userToSend.FirstName
                },
                new TagsReplacements()
                {
                    FindValue = "CHWFullName",
                    ReplacementValue = userToSend.FullName
                },
                new TagsReplacements()
                {
                    FindValue = "PregnantMomFullName",
                    ReplacementValue = mother.User.FullName
                },
                new TagsReplacements()
                {
                    FindValue = "HealthCareWorkerId",
                    ReplacementValue = mother.HealthCareWorkerId.ToString()
                }
            };

            // Valid for 21 days after notification triggered.
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGPortalCHWMaternalDistressMother, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, DateTime.Now.AddDays(21), false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(mother.UserId.Value, "ApplicationUser") });
        }

        public async Task<bool> SendGGPortalCHWMaternalDistressNotificationInfant(
           [Service] ApplicationUserManager userManager,
           [Service] INotificationService notificationService, 
           string hcwUserId, Infant infant)
        {
            var userToSend = userManager.FindByIdAsync(hcwUserId).Result;

            List<TagsReplacements> replacements = new List<TagsReplacements>()
            {
                new TagsReplacements()
                {
                    FindValue = "CHWFirstName",
                    ReplacementValue = userToSend.FirstName
                },
                new TagsReplacements()
                {
                    FindValue = "CHWFullName",
                    ReplacementValue = userToSend.FullName
                },
                new TagsReplacements()
                {
                    FindValue = "CaregiverFullName",
                    ReplacementValue = infant.Caregiver.FullName
                },
                new TagsReplacements()
                {
                    FindValue = "HealthCareWorkerId",
                    ReplacementValue = infant.Caregiver.HealthCareWorkerId.ToString()
                }
            };
            
            // Valid for 21 days after notification triggered.
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGPortalCHWMaternalDistressInfant, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, DateTime.Now.AddDays(21), false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(infant.UserId.Value, "ApplicationUser") });
        }

          public async Task<bool> SendGGReferDOHANotification (
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string childFirstName, string caregiverFirstName, string infantUserId, Guid referralId)
        {
          List<TagsReplacements> replacements = new List<TagsReplacements>(){
                new TagsReplacements()
            {
                FindValue = "ChildFirstName",
                ReplacementValue = childFirstName
            },new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            },new TagsReplacements()
            {
                FindValue = "infantId",
                ReplacementValue = infantUserId
            } };

            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGReferDOHA, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGReferSASSANotification (
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string childFirstName, string caregiverFirstName, string infantUserId, Guid referralId)
        {
          List<TagsReplacements> replacements = new List<TagsReplacements>(){
                new TagsReplacements()
            {
                FindValue = "ChildFirstName",
                ReplacementValue = childFirstName
            },new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            },new TagsReplacements()
            {
                FindValue = "infantId",
                ReplacementValue = infantUserId
            } };
            var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGReferSASSA, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

          public async Task<bool> SendGGMaternalDistressNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string caregiverFirstName, string motherUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            });
            replacements.Add(new TagsReplacements()
                {
                    FindValue = "motherId",
                    ReplacementValue = motherUserId
            });
           var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGMaternalDistress, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGMaternalDistressInfantNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string caregiverFirstName, string infantUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            });
            replacements.Add(new TagsReplacements()
                {
                    FindValue = "infantId",
                    ReplacementValue = infantUserId
            });
           var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGMaternalDistressInfant, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGSubstanceAbuseNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string caregiverFirstName, string motherUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            });
             replacements.Add(new TagsReplacements()
                {
                    FindValue = "motherId",
                    ReplacementValue = motherUserId
            });
            var userToSend = await userManager.FindByIdAsync(userId);
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGSubstanceAbuse, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGPregnantMomLowMUACNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string caregiverFirstName, string motherUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            });
            replacements.Add(new TagsReplacements()
            {
                FindValue = "motherId",
                ReplacementValue = motherUserId
            });
            var userToSend = await userManager.FindByIdAsync(userId);
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGPregnantMomLowMUAC, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements,  null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        public async Task<bool> SendGGClinicVisitsNotUpToDateMotherNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string caregiverFirstName, string motherUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
            replacements.Add(new TagsReplacements()
            {
                FindValue = "CaregiverFirstName",
                ReplacementValue = caregiverFirstName
            });
               replacements.Add(new TagsReplacements()
            {
                FindValue = "motherId",
                ReplacementValue = motherUserId
            });
            var userToSend = await userManager.FindByIdAsync(userId);
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGClinicVisitsNotUpToDateMother, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Amber, replacements,null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

         public async Task<bool> SendGGClinicVisitsNotUpToDateInfantNotification(
        [Service] ApplicationUserManager userManager,
        [Service] INotificationService notificationService, string userId, string clientFirstName, string infantUserId, Guid referralId)
        {
            List<TagsReplacements> replacements = new List<TagsReplacements>();
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "CaregiverFirstName",
                    ReplacementValue = clientFirstName
                });
                replacements.Add(new TagsReplacements()
                {
                    FindValue = "infantId",
                    ReplacementValue = infantUserId
                });
                var userToSend = userManager.FindByIdAsync(userId).Result;
            return await notificationService.SendNotificationAsync(null, TemplateTypeConstants.GGClinicVisitsNotUpToDateInfant, DateTime.Now.Date, userToSend, "", MessageStatusConstants.Red, replacements, null, false, true, null,
                relatedEntities: new List<RelatedEntity> { new RelatedEntity(referralId, "VisitDataStatus") });
        }

        /// <summary>
        /// Sent when a client has more than one open referral. Uses ProfileUrl so one template can deep-link mother or infant.
        /// </summary>
        public async Task<bool> SendGGMultipleReferralsNotification(
            [Service] ApplicationUserManager userManager,
            [Service] INotificationService notificationService,
            string userId,
            string clientFirstName,
            int noOfReferrals,
            string profileUrl,
            string clientUserId,
            Guid referralId)
        {
            var replacements = new List<TagsReplacements>
            {
                new TagsReplacements
                {
                    FindValue = "ClientFirstName",
                    ReplacementValue = clientFirstName
                },
                new TagsReplacements
                {
                    FindValue = "NoOfReferrals",
                    ReplacementValue = noOfReferrals.ToString()
                },
                new TagsReplacements
                {
                    FindValue = "ProfileUrl",
                    ReplacementValue = profileUrl
                },
                // Support Action shapes that use motherId / infantId placeholders
                new TagsReplacements
                {
                    FindValue = "motherId",
                    ReplacementValue = clientUserId
                },
                new TagsReplacements
                {
                    FindValue = "infantId",
                    ReplacementValue = clientUserId
                },
            };

            var userToSend = await userManager.FindByIdAsync(userId);

            // Expire only this client's prior multi-referral notice (via related ApplicationUser), then re-send with updated count.
            // Avoid expireOldMessagesOfType — that would clear multi-referral notices for all of this HCW's clients.
            await notificationService.ExpireNotificationsTypesForUser(
                userId,
                TemplateTypeConstants.GGMultipleReferrals,
                searchCriteria: null,
                protocol: null,
                relatedToUserId: Guid.Parse(clientUserId));

            return await notificationService.SendNotificationAsync(
                null,
                TemplateTypeConstants.GGMultipleReferrals,
                DateTime.Now.Date,
                userToSend,
                "",
                MessageStatusConstants.Red,
                replacements,
                null,
                expireOldMessagesOfType: false,
                dontSendIfExists: false,
                searchCriteria: null,
                relatedEntities: new List<RelatedEntity>
                {
                    new RelatedEntity(referralId, "VisitDataStatus"),
                    new RelatedEntity(Guid.Parse(clientUserId), "ApplicationUser")
                });
        }
    }
}
