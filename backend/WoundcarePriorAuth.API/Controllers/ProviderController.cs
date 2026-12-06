using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.API.Helper;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Provider;

namespace WoundcarePriorAuth.API.Controllers
{    
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class ProviderController : ControllerBase
    {
        private readonly IProviderManager _iProviderManager;
        public ProviderController(IProviderManager iProviderManager)
        {
            _iProviderManager = iProviderManager;
        }

        /// <summary>
        /// To Get Facility by OrganisationId.
        /// </summary>
        /// <param name="request">Request parameter with Product information.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<ProviderListByWhitelabelId>>> GetProviderListByWhitelabelId(Guid whitelabelId, string roleName)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            var result = await _iProviderManager.GetProviderListByWhitelabelId(whitelabelId, email, roleName);
            return result;
        }        
    }
}