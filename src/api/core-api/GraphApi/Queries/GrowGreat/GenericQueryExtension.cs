using ECDLink.Abstractrions.GraphQL.Attributes;
using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.Core.Documents;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Documents;
using ECDLink.DataAccessLayer.Entities.Users;
using ECDLink.DataAccessLayer.Helpers;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Security.Extensions;
using HotChocolate;
using HotChocolate.Data;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EcdLink.Api.CoreApi.GraphApi.Queries.CHWConnect
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class GenericQueryExtension
    {
        [UseSorting]
        [Permission(PermissionGroups.DOCUMENTS, GraphActionEnum.View)]
        public List<Document> GetAllClientRecords(
            [Service] IHttpContextAccessor contextAccessor,
            IGenericRepositoryFactory repoFactory,
            string search = null,
            string[] showOnlyTypes = null,
            string[] showOnlyStatus = null,
            PagedQueryInput pagingInput = null)
        {
            var uId = contextAccessor.HttpContext.GetUser().Id;
            var docRepo = repoFactory.CreateGenericRepository<Document>(userContext: uId);
            var infantRepo = repoFactory.CreateGenericRepository<Infant>(userContext: uId);
            var motherRepo = repoFactory.CreateGenericRepository<Mother>(userContext: uId);
            var caregiverRepo = repoFactory.CreateGenericRepository<Caregiver>(userContext: uId);
            var healthCareWorkerRepo = repoFactory.CreateGenericRepository<HealthCareWorker>(userContext: uId);

            if (showOnlyTypes == null)
            {
                showOnlyTypes = new[] { DocumentTypeConstants.MaternalCaseRecord, DocumentTypeConstants.RoadToHealthBook };
            }

            var docsQuery = docRepo.GetAll().Include(d => d.DocumentType).Where(x => showOnlyTypes.Contains(x.DocumentType.Name)).Where(x => x.UserId != null);

            if (pagingInput is not null)
            {
                if (pagingInput.PageSize is not null)
                    docsQuery = PaginationHelper.AddPaging(pagingInput?.RowOffset ?? 0, pagingInput?.PageSize ?? 100, docsQuery);
                docsQuery = PaginationHelper.AddFiltering(pagingInput?.FilterBy, docsQuery);
            }

            var docsList = docsQuery.OrderByDescending(x => x.UpdatedDate).ToList();

            //populate additional user info based on usertypes - createduser is HCW, userid is infant/mother
            foreach (var doc in docsList)
            {
                HealthCareWorker hcw = new HealthCareWorker(); 

                if (doc.DocumentType.Name == DocumentTypeConstants.MaternalCaseRecord)
                {
                    //mother
                    Mother mother = motherRepo.GetAll().Where(x => x.UserId == doc.UserId).FirstOrDefault();
                    if (mother != null && mother.User != null)
                    {
                        doc.ClientName = mother.User.FirstName + " " + mother.User.Surname;
                        doc.ClientStatus = (mother.IsActive ? "Active" : "Inactive");

                        hcw = healthCareWorkerRepo.GetAll().Where(x => x.Id == mother.HealthCareWorkerId).FirstOrDefault();
                    }
                } 
                else if (doc.DocumentType.Name == DocumentTypeConstants.RoadToHealthBook)
                {
                    Caregiver caregiver = new Caregiver();
                    //infants
                    Infant infant = infantRepo.GetAll().Where(x => x.UserId == doc.UserId).FirstOrDefault();
                    if (infant != null && infant.Caregiver != null)
                    {
                        doc.ClientName = infant.Caregiver.FirstName + " " + infant.Caregiver.Surname + " & " + infant.User.FirstName;
                        doc.ClientStatus = (infant.Caregiver.IsActive ? "Active" : "Inactive");

                        if (infant.Caregiver != null) {
                            caregiver = caregiverRepo.GetAll().Where(x => x.Id == infant.CaregiverId).FirstOrDefault();
                            if (caregiver != null && caregiver.HealthCareWorkerId != null)
                            {
                                hcw = healthCareWorkerRepo.GetAll().Where(x => x.Id == caregiver.HealthCareWorkerId).FirstOrDefault();
                            }
                        }
                    }
                }
                if (hcw != null && hcw.User != null)
                {
                    doc.CreatedUser = hcw.User;
                    doc.CreatedByName = hcw.User.FirstName + " " + hcw.User.Surname;
                }
            }

            if (showOnlyStatus == null)
            {
                showOnlyStatus = new[] { "Active", "Inactive" };
            }
            docsList = docsList.Where(x => showOnlyStatus.Contains(x.ClientStatus)).ToList();

            if (!string.IsNullOrWhiteSpace(search))
            {
                docsList = docsList.Where(x => (x.ClientName!= null && x.ClientName.Contains(search, StringComparison.OrdinalIgnoreCase)) || (x.CreatedByName != null && x.CreatedByName.Contains(search, StringComparison.OrdinalIgnoreCase))).ToList(); 
            }

            return docsList;
        }

    }
}
