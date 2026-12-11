using ECDLink.Abstractrions.Constants;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities.Documents;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Entities.Visits;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using HotChocolate;
using System;
using System.Linq;
using System.Threading.Tasks;
using static EcdLink.Api.CoreApi.Constants;

namespace EcdLink.Api.CoreApi.Services
{
    /// <summary>
    /// Archives active mother profiles that are older than 60 days and have no maternal case record.
    /// Also soft-archives unattended mother visits and clears related notifications.
    /// Runs daily via DailyNotificationRunner; auto-registered as INotificationTask.
    /// </summary>
    public class ArchiveMotherProfilesWithoutMaternalRecordTask : INotificationTask
    {
        private readonly INotificationService _notificationService;
        private readonly IGenericRepository<Mother, Guid> _motherRepo;
        private readonly IGenericRepository<Document, Guid> _documentRepo;
        private readonly IGenericRepository<Visit, Guid> _visitRepo;
        private readonly Guid _applicationUserId;

        public ArchiveMotherProfilesWithoutMaternalRecordTask(
            IGenericRepositoryFactory repositoryFactory,
            HierarchyEngine hierarchyEngine,
            [Service] INotificationService notificationService)
        {
            _notificationService = notificationService;
            _applicationUserId = hierarchyEngine.GetAdminUserId().GetValueOrDefault();

            _motherRepo = repositoryFactory.CreateGenericRepository<Mother>(userContext: _applicationUserId);
            _documentRepo = repositoryFactory.CreateGenericRepository<Document>(userContext: _applicationUserId);
            _visitRepo = repositoryFactory.CreateGenericRepository<Visit>(userContext: _applicationUserId);
        }

        public bool ShouldRunToday()
        {
            return true;
        }

        public async Task SendNotifications()
        {
            var cutoffDate = DateTime.Today.AddDays(-60);

            // Materialise each query fully before the next one — shared DbContext cannot
            // have overlapping readers / concurrent operations.
            var mothersToConsider = _motherRepo.GetAll()
                .Where(x => x.IsActive && x.InsertedDate < cutoffDate)
                .ToList();

            if (!mothersToConsider.Any())
            {
                return;
            }

            var motherUserIds = mothersToConsider
                .Where(x => x.UserId.HasValue)
                .Select(x => x.UserId)
                .ToList();

            // Mothers that have a maternal case record document
            var mothersWithRecords = _documentRepo.GetAll()
                .Where(x => motherUserIds.Contains(x.UserId)
                            && x.Name == GGSettings.maternal_record_name)
                .Select(x => x.UserId)
                .Distinct()
                .ToList();

            var mothersToArchive = mothersToConsider
                .Where(m => m.UserId.HasValue && !mothersWithRecords.Contains(m.UserId))
                .ToList();

            if (!mothersToArchive.Any())
            {
                return;
            }

            var motherEntityIds = mothersToArchive.Select(m => m.Id).ToList();
            var now = DateTime.Now;
            var updatedBy = _applicationUserId.ToString();

            // Soft-archive unattended (not completed) visits for these mothers
            var unattendedVisits = _visitRepo.GetAll()
                .Where(v => v.IsActive
                            && !v.Attended
                            && v.MotherId.HasValue
                            && motherEntityIds.Contains(v.MotherId.Value))
                .ToList();

            foreach (var visit in unattendedVisits)
            {
                visit.IsActive = false;
                visit.UpdatedBy = updatedBy;
                visit.UpdatedDate = now;
                _visitRepo.Update(visit);
            }

            foreach (var mother in mothersToArchive)
            {
                mother.IsActive = false;
                mother.UpdatedBy = updatedBy;
                mother.UpdatedDate = now;
                _motherRepo.Update(mother);

                // Soft-expire any notifications related to this mother entity
                await _notificationService.DeleteAllNotificationsRelatedToEntity(mother.Id);

                // Some mother notifications are keyed to ApplicationUser rather than Mother
                if (mother.UserId.HasValue)
                {
                    await _notificationService.DeleteAllNotificationsRelatedToEntity(mother.UserId.Value);
                }

                // Hard-delete duplicate-mother group notifications (same as EventRecordManager.ArchiveMother)
                _notificationService.DeleteGroupNotifications(TemplateTypeConstants.DuplicateMotherAdded, mother.Id);
            }
        }
    }
}
