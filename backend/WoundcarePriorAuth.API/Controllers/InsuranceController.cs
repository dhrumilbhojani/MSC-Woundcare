using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Insurance;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class InsuranceController : ControllerBase
    {
        private readonly IInsuranceManager _iInsuranceManager;
        public InsuranceController(IInsuranceManager iInsuranceManager)
        {
            _iInsuranceManager = iInsuranceManager;
        }

        [HttpGet]
        public async Task<APIResponse<List<InsuranceListByWhitelabel>>> GetInsuranceListByWhitelabelId(Guid whiteLabelId)
        {
            var result = await _iInsuranceManager.GetInsuranceListByWhitelabelId(whiteLabelId);
            return result;
        }        
    }
}