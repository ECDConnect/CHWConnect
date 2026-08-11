using EcdLink.Api.CoreApi.GraphApi.Models.CHWConnect;
using EcdLink.Api.CoreApi.Managers.Users.CHWConnect;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Context;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class CaregiveQueryExtension
    {
        [Permission(PermissionGroups.CAREGIVER, GraphActionEnum.View)]
        public List<Caregiver> GetAllCaregiversForHealthCareWorker(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var careGiverRepo = repoFactory.CreateGenericRepository<Caregiver>(userContext: uId);
            var motherRepo = repoFactory.CreateGenericRepository<Mother>(userContext: uId);

            List<Caregiver> caregivers = new List<Caregiver>();
            List<Mother> mother_caregivers = new List<Mother>();

            if (uId != Guid.Empty)
            {
                // get all caregivers linked to HCW
                caregivers = careGiverRepo.GetAll().Where(x => x.HealthCareWorkerId == uId).ToList();

                // get all mothers linked to HCW that is also registered as caregivers
                mother_caregivers = motherRepo.GetAll().Where(x => x.HealthCareWorkerId == uId && x.LinkedCaregiverId.HasValue).ToList();

                // loop through both lists and mark the caregiver as a mother
                foreach (var caregiver in caregivers)
                {
                    foreach (var mother in mother_caregivers)
                    {
                        if (caregiver.Id == mother.LinkedCaregiverId)
                        {
                            caregiver.isMother = true;
                        }
                    }
                }
            }
            return caregivers;
        }

        [Permission(PermissionGroups.CAREGIVER, GraphActionEnum.View)]
        public CaregiverClients GetCaregiverClients([Service] InfantManager infantManager, [Service] MotherManager motherManager, string caregiverId)
        {
            // EC-145: what connects clients is the caregiver;
            // so if a pregnant mom is also a caregiver to a child. the child & the pregnant mom are two linked clients. 
            // If there is more than one child linked to the same caregiver.all those child clients are linked.

            CaregiverClients clients = new CaregiverClients();
            clients.Infants = infantManager.GetAllInfantsForCaregiver(Guid.Parse(caregiverId));
            clients.Mother = motherManager.GetMotherForCaregiver(Guid.Parse(caregiverId));

            return clients;
        }

    }
}
