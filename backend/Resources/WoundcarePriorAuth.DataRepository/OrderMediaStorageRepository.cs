using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class OrderMediaStorageRepository : Repository<OrderMediaStorage>, IOrderMediaStorageRepository
    {
        public OrderMediaStorageRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}