using ECDLink.DataAccessLayer.Managers;
using ECDLink.Tenancy.Context;
using ECDLink.Tenancy.Model;
using HotChocolate;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Components.RenderTree;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;

namespace EcdLink.Api.CoreApi.Tenancy.Api
{
    [Route("api/tenancy")]
    [Authorize]
    [ApiController]
    public class TenancyController : ControllerBase
    {

        private readonly ApplicationRoleManager _roleManager;

        public TenancyController([Service] ApplicationRoleManager roleManager)
        {
            _roleManager = roleManager;
        }

        [AllowAnonymous]
        [HttpGet("current")]
        public IActionResult GetCurrent()
        {
            var internalModel = TenantExecutionContext.Tenant;
            TenantModel tenant = null;
            if (internalModel == null)
            {
                tenant = new TenantModel();
            }
            else
            {
                tenant = new TenantModel(internalModel);
            }

            var model = new TenantModelAPI(tenant);
            return new OkObjectResult(model);
        }
    }
}
