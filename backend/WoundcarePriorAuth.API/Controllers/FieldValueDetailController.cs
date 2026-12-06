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
    public class FieldValueDetailController : ControllerBase
    {
        private readonly IFieldValueDetailManager _iFieldValueDetailManager;
        public FieldValueDetailController(IFieldValueDetailManager iFieldValueDetailManager)
        {
            _iFieldValueDetailManager = iFieldValueDetailManager;
        }

        [HttpGet]
        public async Task<APIResponse<List<FieldValueDetailVM>>> GetFieldValueList(Guid whiteLabelId, Guid? woundTypeId, string fieldName)
        {
            var result = await _iFieldValueDetailManager.GetFieldValueList(whiteLabelId, woundTypeId,fieldName);
            return result;
        }        
    }
}