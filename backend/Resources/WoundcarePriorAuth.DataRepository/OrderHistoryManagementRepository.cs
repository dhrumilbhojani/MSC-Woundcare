using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class OrderHistoryManagementRepository : Repository<OrderHistoryManagement>, IOrderHistoryManagementRepository
    {
        public OrderHistoryManagementRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}
