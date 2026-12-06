using Microsoft.Data.SqlClient;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Product;
using Microsoft.EntityFrameworkCore;

namespace WoundcarePriorAuth.DataRepository
{
    public class ProductRepository : Repository<Product>, IProductRepository
    {
        public ProductRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }

        public async Task<List<ProductListByProvider>> ProductListByProviderId(Guid providerUserId)
        {
            SqlParameter[] sqlParameters = new SqlParameter[]
            {
                new SqlParameter("@pProviderId", providerUserId)
            };
            //List<ProductListByProvider> productList = await _context.Set<ProductListByProvider>().FromSqlRaw("Prc_GetProductListByProvider @pProviderId", sqlParameters).ToListAsync();
            List<ProductListByProvider> productList = await _context.Set<ProductListByProvider>().FromSqlRaw("Prc_GetProductListByOrganization @pProviderId", sqlParameters).ToListAsync();
            return productList;
        }
    }
}