using ECDLink.Abstractrions.GraphQL.Enums;
using ECDLink.DataAccessLayer.Entities;
using ECDLink.DataAccessLayer.Entities.Notifications;
using ECDLink.DataAccessLayer.Repositories.Factories;
using ECDLink.EGraphQL.Authorization;
using ECDLink.Security;
using ECDLink.Tenancy.Context;
using HotChocolate;
using HotChocolate.Types;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ECDLink.DataAccessLayer.Helpers;
using ECDLink.Abstractrions.GraphQL.Attributes;
using Microsoft.AspNetCore.Http;
using ECDLink.Security.Extensions;
using HotChocolate.Data;
using ECDLink.DataAccessLayer.Managers;
using ECDLink.Core.Services.Interfaces;

namespace EcdLink.Api.CoreApi.GraphApi.Queries
{
    [ExtendObjectType(OperationTypeNames.Query)]
    public class UserQueryTypeExtension
    {
        private const string USER = PermissionGroups.USER;
        private static readonly string[] _customFilterTypes = new string[] { nameof(SiteAddress.Province).ToLowerInvariant(), Roles.ADMINISTRATOR.ToLowerInvariant() };
        public UserQueryTypeExtension()
        {
        }

        [Permission(PermissionGroups.PORTAL, GraphActionEnum.View)]
        // TODO: Move paging code into a "Pagination" service
        // TODO: Builder pattern for query?
        [UseSorting]
        public async Task<IQueryable<ApplicationUser>> GetUsersAsync(
            [Service] ApplicationUserManager userManager,
            [Service] IGenericRepositoryFactory repoFactory,
            [Service] IHttpContextAccessor httpContextAccessor,
            PagedQueryInput pagingInput = null,
            string search = null,
            bool? isActive = null)
        {
            Guid tenantId = TenantExecutionContext.Tenant.Id;

            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;
            ApplicationUser currentUser = await userManager.FindByIdAsync(currentUserId.ToString());
            var userIsAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR) || await userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR);

            var usersQuery = userManager.Users
                .Where(u => u.TenantId == tenantId)
                .AsNoTracking();

            usersQuery = await GetAllAdminUsersForTenantAndExclude(userManager, userIsAdmin, usersQuery);

            usersQuery = AddProvinceFilter(repoFactory, pagingInput, usersQuery);
            usersQuery = await AddAdministratorFilter(userManager, pagingInput, usersQuery);
            usersQuery = PaginationHelper.AddFiltering(pagingInput?.FilterBy, usersQuery);
            usersQuery = AddDefaultUserSearch(search, usersQuery);

            if (isActive.HasValue)
                usersQuery = usersQuery.Where(u => u.IsActive == isActive.Value);

            if (pagingInput is not null && pagingInput.PageSize is not null)
                usersQuery = PaginationHelper.AddPaging(pagingInput.RowOffset, pagingInput.PageSize ?? 1, usersQuery);

            return usersQuery;
        }

        private static IQueryable<ApplicationUser> AddDefaultUserSearch(string search, IQueryable<ApplicationUser> usersQuery)
        {
            if (!string.IsNullOrWhiteSpace(search))
                usersQuery = usersQuery
                    .Where(h => EF.Functions.ILike(h.FullName, $"%{search}%")
                    || EF.Functions.ILike(h.IdNumber, $"%{search}%")
                    || EF.Functions.ILike(h.PhoneNumber, $"%{search}%")
                    || EF.Functions.ILike(h.Email, $"%{search}%"));
            return usersQuery;
        }

        private static async Task<IQueryable<ApplicationUser>> GetAllAdminUsersForTenantAndExclude(ApplicationUserManager userManager, bool userIsAdmin, IQueryable<ApplicationUser> usersQuery)
        {
            if (!userIsAdmin)
            {
                var adminUsers = await userManager.GetUsersInRoleAsync(Roles.ADMINISTRATOR);
                var adminUserIds = adminUsers
                    .Where(u => u.TenantId == TenantExecutionContext.Tenant.Id)
                    .Select(r => r.Id)
                    .ToList();

                usersQuery = usersQuery.Where(u => !adminUserIds.Contains(u.Id));
            }

            return usersQuery;
        }

        [Permission(PermissionGroups.PORTAL, GraphActionEnum.View)]
        // TODO: Move paging code into a "Pagination" service
        // TODO: Builder pattern for query?
        public async Task<int> GetCountUsersAsync(
            [Service] ApplicationUserManager userManager,
            [Service] IGenericRepositoryFactory repoFactory,
            [Service] IHttpContextAccessor httpContextAccessor,
            PagedQueryInput pagingInput = null,
            string search = null,
            bool? isActive = null)
        {
            Guid tenantId = TenantExecutionContext.Tenant.Id;

            var currentUserId = httpContextAccessor.HttpContext.GetUser().Id;
            ApplicationUser currentUser = await userManager.FindByIdAsync(currentUserId.ToString());
            var userIsAdmin = await userManager.IsInRoleAsync(currentUser, Roles.ADMINISTRATOR) || await userManager.IsInRoleAsync(currentUser, Roles.SUPER_ADMINISTRATOR);

            var usersQuery = userManager.Users
                .Where(u => u.TenantId == tenantId)
                .AsNoTracking();

            usersQuery = await GetAllAdminUsersForTenantAndExclude(userManager, userIsAdmin, usersQuery);

            usersQuery = AddProvinceFilter(repoFactory, pagingInput, usersQuery);
            usersQuery = await AddAdministratorFilter(userManager, pagingInput, usersQuery);
            usersQuery = PaginationHelper.AddFiltering(pagingInput?.FilterBy, usersQuery);
            usersQuery = AddDefaultUserSearch(search, usersQuery);

            if (isActive.HasValue)
                usersQuery = usersQuery.Where(u => u.IsActive == isActive.Value);

            return usersQuery.Count();
        }

        // Can this become generic?
        private IQueryable<ApplicationUser> AddProvinceFilter(
            IGenericRepositoryFactory repoFactory,
            PagedQueryInput pagingInput,
            IQueryable<ApplicationUser> usersQuery)
        {
            if (pagingInput is null)
                return usersQuery;

            var provinceFilters = pagingInput.FilterBy?
                .Where(f => f.FieldName.ToLowerInvariant() == nameof(SiteAddress.Province).ToLowerInvariant())
                .ToList();

            if (provinceFilters?.Any() ?? false)
            {
                using var provinceRepo = repoFactory.CreateGenericRepository<Province>();
                var provinces = provinceRepo.GetAll()
                    .Where(p =>
                    (p.TenantId == null || p.TenantId == TenantExecutionContext.Tenant.Id)
                    && p.IsActive);

                var provinceIds = new List<Guid>();

                foreach (var provinceFilter in provinceFilters)
                {
                    if (provinceFilter.FilterType == InputFilterComparer.Equals)
                    {
                        var provinceId = provinces.FirstOrDefault(p => p.Description == provinceFilter.Value)?.Id;
                        if (provinceId is not null && provinceId != Guid.Empty)
                            provinceIds.Add(provinceId ?? Guid.Empty);
                    }
                    else if (provinceFilter.FilterType == InputFilterComparer.Contains)
                    {
                        var provinceIdsToAdd = provinces
                            .Where(p => p.Description.Contains(provinceFilter.Value))
                            .Select(p => p.Id)
                            .ToList();
                        provinceIds.AddRange(provinceIdsToAdd);
                    }
                    else if (provinceFilter.FilterType == InputFilterComparer.ILike)
                    {
                        var provinceIdsToAdd = provinces
                            .Where(p => EF.Functions.ILike(p.Description, $"%{provinceFilter.Value}%"))
                            .Select(p => p.Id)
                            .ToList();
                        provinceIds.AddRange(provinceIdsToAdd);
                    }
                }


                return usersQuery;
            }

            return usersQuery;
        }

        // TODO: add logic to comply with, Admins can see admins, but other users can't see admins
        private async Task<IQueryable<ApplicationUser>> AddAdministratorFilter(
            ApplicationUserManager userManager,
            ECDLink.Abstractrions.GraphQL.Attributes.PagedQueryInput pagingInput,
            IQueryable<ApplicationUser> usersQuery)
        {
            // Just get the last "Administrator" filter element, more than one doesn't make sense.
            var adminFilter = pagingInput?.FilterBy?
                .Where(f => f.FieldName.ToLowerInvariant() == Roles.ADMINISTRATOR.ToLowerInvariant())
                .LastOrDefault();
            if (!bool.TryParse(adminFilter?.Value, out bool isAdminFilterValue))
                isAdminFilterValue = false;

            if (adminFilter is not null)
            {
                var adminUsers = await userManager.GetUsersInRoleAsync(Roles.ADMINISTRATOR);
                var adminUserIds = adminUsers
                    .Where(u => u.IsActive == true && u.TenantId == TenantExecutionContext.Tenant.Id)
                    .Select(r => r.Id).ToList();

                // Get where user.Id is in admin id list. Or not in adminId list if isAdminFilterValue == false
                return usersQuery.Where(u => isAdminFilterValue ? adminUserIds.Contains(u.Id) : !adminUserIds.Contains(u.Id));
            }

            return usersQuery;
        }


        [Permission(PermissionGroups.USER, GraphActionEnum.View)]
        public async Task<ApplicationUser> GetUserById(
            [Service] ApplicationUserManager userManager,
            [Service] ApplicationRoleManager roleManager,
            [Service] IHttpContextAccessor httpContextAccessor,
            IGenericRepositoryFactory repoFactory,
            string userId)
        {
            if (string.IsNullOrEmpty(userId))
            {
                userId = httpContextAccessor.HttpContext.GetUserId().ToString();
            }
            var user = await userManager.FindByIdAsync(userId);

            if (user is null)
            {
                return default(ApplicationUser);
            }

            return user;
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.View)]
        public UserByToken GetUserByToken(
            [Service] ApplicationUserManager userManager,
            IGenericRepositoryFactory repoFactory,
            string token)
        {
            UserByToken tokenuser = new UserByToken();
            if (token != null)
            {
                var shortUrlRepo = repoFactory.CreateGenericRepository<ShortenUrlEntity>(userContext: null);

                var tokenusr = shortUrlRepo.GetAll().Where(x => x.URL.Contains(token)).OrderByDescending(x => x.InsertedDate).FirstOrDefault();
                if (tokenusr != null)
                {
                    var user = userManager.FindByIdAsync(tokenusr.UserId.ToString()).Result;

                    if (user is null)
                    {
                        throw new Exception("User not found.");
                    }

                    Guid tenantId = TenantExecutionContext.Tenant.Id;

                    if (user.TenantId != tenantId && user.TenantId != null)
                    {
                        throw new Exception("Cross tenant access denied.");
                    }

                    tokenuser.FullName = user.FullName;
                    tokenuser.PhoneNumber = user.PhoneNumber;
                    tokenuser.UserId = user.Id.ToString();
                    tokenuser.RoleName = USER;
                }
            }
            return tokenuser;
        }

        [Permission(PermissionGroups.USER, GraphActionEnum.View)]
        public async Task<string> getMoodleSessionForCurrentUser(
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ITrainingService moodleService)
        {
            var currentUser = httpContextAccessor.HttpContext.GetUser();
            if (currentUser == null) return null;
            return (await moodleService.CreateUserAsync(currentUser.Id)).ToString();
        }

    }
}
