using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Woundtype;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class WoundtypeController : ControllerBase
    {
        private readonly IWoundtypeManager _iWoundtypeManager;
        public WoundtypeController(IWoundtypeManager iWoundtypeManager)
        {
            _iWoundtypeManager = iWoundtypeManager;
        }

        /// <summary>
        /// To Get Woundtype by Whitelabel.
        /// </summary>
        /// <param name="request">Request parameter with whitelabel id.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<WoundtypeListByWhitelabel>>> GetWoundtypeListByWhitelabelId(Guid whiteLabelId)
        {
            var result = await _iWoundtypeManager.GetWoundtypeListByWhitelabelId(whiteLabelId);
            return result;
        }

        /// <summary>
        /// To Get ICDCode by Woundtype.
        /// </summary>
        /// <param name="request">Request parameter with whitelabel id and woundtype id.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<ICDCodeListByWoundtype>>> GetICDCodeListByWoundtype(Guid whiteLabelId, Guid woundTypeId)
        {
            var result = await _iWoundtypeManager.GetICDCodeListByWoundtype(whiteLabelId,woundTypeId);
            return result;
        }

        /// <summary>
        /// To Get Chronic ulcer code by Woundtype.
        /// </summary>
        /// <param name="request">Request parameter with whitelabel id and woundtype id.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<ChronicUlcerCodeListByWoundtype>>> GetChronicUlcerCodeListByWoundtype(Guid whiteLabelId, Guid woundTypeId)
        {
            var result = await _iWoundtypeManager.GetChronicUlcerCodeListByWoundtype(whiteLabelId, woundTypeId);
            return result;
        }
    }
}
