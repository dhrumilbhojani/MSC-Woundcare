using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class ProductProviderMappingRepository : Repository<ProductProviderMapping>, IProductProviderMappingRepository
    {
        public ProductProviderMappingRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}