using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.Order;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IOrderManager
    {
        Task<APIResponse<String>> CreateOrder(OrderRequest request);

        Task<APIResponse<String>> UploadOrderDocuments(UploadOrderRequest request);

        Task<APIResponse<GenericGridVM<OrderListVM>>> GetOrderList(PagingInfoVM request, string email);
        Task<APIResponse<OrderDashboardCountResponse>> GetOrderDashboardCounts(Guid userInviteGuid);
        Task<APIResponse<OrderDetailResponse>> GetOrderDetailByGuid(Guid orderGuid, string email);
        Task<APIResponse<String>> UpdateIVRStatus(IVRStatusRequest request);
        Task<APIResponse<String>> UpdateOrderFormStatus(OrderFormStatusUpdateRequest request);
        Task<APIResponse<String>> UpdateOrderShippingDetails(UpdateOrderShippingDetailsRequest request);
        Task<(bool IsSuccess, byte[]? FileBytes, string? Message, APIStatus Status)> GetOrderDocumentsAsync(DownloadDocumentsRequest request);
        Task<APIResponse<DocumentURLResponse>> GetOrderDocument(Guid id, string contentType);
        Task<APIResponse<string>> DeleteOrderDocument(Guid id, Guid loggedInUserId);
        Task<APIResponse<string>> CreateOrderForm(OrderFormCreateRequest request);
        Task<APIResponse<bool>> ValidateReorderByGuid(Guid orderGuid);
        Task<APIResponse<List<OrderHistoryDetails>>> GetOrderHistoryDetails(Guid orderGuid);
    }
}
