using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class ProductMediaStorageRepository : Repository<ProductMediaStorage>, IProductMediaStorageRepository
    {
        public ProductMediaStorageRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}