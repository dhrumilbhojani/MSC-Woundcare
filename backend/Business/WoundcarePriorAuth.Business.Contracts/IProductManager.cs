using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IProductManager
    {
        Task<APIResponse<List<ProductListByOrganisationId>>> GetProductListByOrganisationId(Guid id);
        Task<APIResponse<List<ProductListByProvider>>> GetProductListByProviderId(Guid providerId);

    }
}
