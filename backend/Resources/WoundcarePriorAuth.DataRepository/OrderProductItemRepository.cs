using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class OrderProductItemRepository : Repository<OrderProductItem>, IOrderProductItemRepository
    {
        public OrderProductItemRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}