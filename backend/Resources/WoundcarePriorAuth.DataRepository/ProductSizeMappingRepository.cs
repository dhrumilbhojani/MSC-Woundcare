using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class ProductSizeMappingRepository : Repository<ProductSizeMapping>, IProductSizeMappingRepository
    {
        public ProductSizeMappingRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}