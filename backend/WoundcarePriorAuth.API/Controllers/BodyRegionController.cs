using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.BodyRegion;

namespace WoundcarePriorAuth.API.Controllers
{   
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class BodyRegionController : ControllerBase
    {
        private readonly IBodyRegionManager _iBodyRegionManager;
        public BodyRegionController(IBodyRegionManager iBodyRegionManager)
        {
            _iBodyRegionManager = iBodyRegionManager;
        }

        [HttpGet]
        public async Task<APIResponse<List<BodyRegionList>>> GetBodyRegionListByWhitelabelId(Guid whiteLabelId)
        {
            var result = await _iBodyRegionManager.GetBodyRegionListByWhitelabelId(whiteLabelId);
            return result;
        }        
    }
}