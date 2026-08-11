using ECDLink.Abstractrions.Constants;
using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Entities.PointsEngine;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using HotChocolate;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Services
{
    public class CloseInfantFoldersTask : INotificationTask
    {
        private readonly INotificationService _notificationService;

        private IGenericRepository<Infant, Guid> _infantRepo;
        private IGenericRepository<HealthCareWorker, Guid> _healthCareWorkerRepo;
        private ApplicationUserManager _userManager;
        private Guid _applicationUserId;

        public CloseInfantFoldersTask(
            IGenericRepositoryFactory repositoryFactory,
            [Service] INotificationService notificationService,
            HierarchyEngine hierarchyEngine,
            ApplicationUserManager userManager)
        {
            _notificationService = notificationService;
            _userManager = userManager;

            _applicationUserId = hierarchyEngine.GetAdminUserId().GetValueOrDefault();

            _infantRepo = repositoryFactory.CreateGenericRepository<Infant>(userContext: _applicationUserId);
            _healthCareWorkerRepo = repositoryFactory.CreateGenericRepository<HealthCareWorker>(userContext: _applicationUserId);
        }

        public bool ShouldRunToday()
        {
            return true;
        }

        public async Task SendNotifications()
        {
            var fiveYearsAndSevenDaysAgo = DateTime.Now.AddYears(-5).AddDays(-7);

            var infants = _infantRepo.GetAll()
                .Where(x => x.IsActive == true
                    && x.User.DateOfBirth < fiveYearsAndSevenDaysAgo).ToList();

            foreach (var infant in infants)
            {
                infant.IsActive = false;
                _infantRepo.Update(infant);

                var infantUser = _userManager.FindByIdAsync(infant.UserId).Result;
                if (infantUser != null)
                {
                    infantUser.IsActive = false;
                    await _userManager.UpdateAsync(infantUser);
                }

                _notificationService.DeleteGroupNotifications(TemplateTypeConstants.DuplicateChildAdded, infant.Id);
            }
        }
    }
}
