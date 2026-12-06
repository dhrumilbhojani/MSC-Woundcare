using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class ProductController : ControllerBase
    {
        private readonly IProductManager _iProductManager;
        public ProductController(IProductManager iProductManager)
        {
            _iProductManager = iProductManager;
        }

        /// <summary>
        /// To Get ProductList by OrganisationId.
        /// </summary>
        /// <param name="request">Request parameter with Product information.</param>
        /// <returns></returns>
        [HttpGet]
        public async Task<APIResponse<List<ProductListByOrganisationId>>> GetProductListByOrganisationId(Guid orgId)
        {
            var result = await _iProductManager.GetProductListByOrganisationId(orgId);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<List<ProductListByProvider>>> GetProductListByProviderId(Guid providerId)
        {
            var result = await _iProductManager.GetProductListByProviderId(providerId);
            return result;
        }
    }
}