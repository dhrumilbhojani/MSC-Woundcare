using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.State;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class StateController : ControllerBase
    {
        private readonly IStateManager _iStateManager;
        public StateController(IStateManager iStateManager)
        {
            _iStateManager = iStateManager;
        }

        /// <summary>
        /// Get State List
        /// </summary>
        /// <param name="request">Request parameter with State grid information.</param>
        /// <returns></returns>
        [HttpPost]
        public async Task<APIResponse<GenericGridVM<StateList>>> GetStateList(PagingInfoVM request)
        {
            var result = await _iStateManager.GetStateList(request);
            return result;
        }

        /// <summary>
        /// To Get StateList by Id.
        /// </summary>
        /// <param name="request">Request parameter with State information.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<StateListByCountryId>>> GetStateListByCountryId(long id)
        {
            var result = await _iStateManager.GetStateListByCountryId(id);
            return result;
        }
    }
}