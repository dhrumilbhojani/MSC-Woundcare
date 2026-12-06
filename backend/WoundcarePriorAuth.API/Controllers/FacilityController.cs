using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Facility;

namespace WoundcarePriorAuth.API.Controllers
{    
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class FacilityController : ControllerBase
    {
        private readonly IFacilityManager _iFacilityManager;
        public FacilityController(IFacilityManager iFacilityManager)
        {
            _iFacilityManager = iFacilityManager;
        }

        /// <summary>
        /// To Get Facility by OrganisationId.
        /// </summary>
        /// <param name="request">Request parameter with Product information.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<FacilityListByOrganisation>>> GetFacilityListByOrganisationId(Guid orgId)
        {
            var result = await _iFacilityManager.GetFacilityListByOrganisationId(orgId);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<List<FacilityListByOrganisation>>> GetFacilityListByHealthcareProviderId(Guid providerID)
        {
            var result = await _iFacilityManager.GetFacilityListByHealthcareProviderId(providerID);
            return result;
        }
    }
}