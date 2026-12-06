using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.Order;
using WoundcarePriorAuth.Data.ViewModels.SPModel;

namespace WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces
{
    public interface IOrderRepository : IRepository<Order>
    {
        Task<GenericGridVM<OrderListVM>> orderList(PagingInfoVM request, Guid? userInviteGuid);
        Task<OrderListByInviteGuidVM> GetOrderCountsByInviteGuid(Guid userInviteGuid);
        Task<OrderDetailSPResponse> GetOrderDetailByGuid(Guid orderGuid, Guid? userInviteGuid);
    }
}