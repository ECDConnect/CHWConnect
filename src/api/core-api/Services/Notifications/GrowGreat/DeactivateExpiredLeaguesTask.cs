using ECDLink.Core.Services.Interfaces;
using ECDLink.DataAccessLayer.Entities.Clinics;
using ECDLink.DataAccessLayer.Entities.Leagues;
using ECDLink.DataAccessLayer.Hierarchy;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.DataAccessLayer.Repositories.Generic.Base;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace EcdLink.Api.CoreApi.Services
{
    public class DeactivateExpiredLeaguesTask : INotificationTask
    {
        private readonly IGenericRepository<League, Guid> _leagueRepo;
        private readonly IGenericRepository<ClinicLeague, Guid> _clinicLeagueRepo;

        public DeactivateExpiredLeaguesTask(
            IGenericRepositoryFactory repositoryFactory,
            HierarchyEngine hierarchyEngine)
        {
            var applicationUserId = hierarchyEngine.GetAdminUserId().GetValueOrDefault();

            _leagueRepo = repositoryFactory.CreateGenericRepository<League>(userContext: applicationUserId);
            _clinicLeagueRepo = repositoryFactory.CreateGenericRepository<ClinicLeague>(userContext: applicationUserId);
        }

        public bool ShouldRunToday()
        {
            return true;
        }

        public Task SendNotifications()
        {
            var today = DateTime.Today;

            // Active through EndDate; inactive the day after EndDate.
            var expiredLeagues = _leagueRepo.GetAll()
                .Where(x => x.IsActive
                    && x.EndDate.HasValue
                    && x.EndDate.Value.Date < today)
                .ToList();

            foreach (var league in expiredLeagues)
            {
                league.IsActive = false;
                _leagueRepo.Update(league);

                var clinicLeagues = _clinicLeagueRepo.GetAll()
                    .Where(x => x.IsActive && x.LeagueId == league.Id)
                    .ToList();

                foreach (var clinicLeague in clinicLeagues)
                {
                    clinicLeague.IsActive = false;
                    _clinicLeagueRepo.Update(clinicLeague);
                }
            }

            return Task.CompletedTask;
        }
    }
}
