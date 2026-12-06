using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using WoundcarePriorAuth.API.Helper;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.Order;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class OrderController : ControllerBase
    {
        private readonly IOrderManager _iOrderManager;
        private readonly UserEngine _userEngine;
        public OrderController(IOrderManager iOrderManager, UserEngine userEngine)
        {
            _iOrderManager = iOrderManager;
            _userEngine = userEngine;
        }

        [HttpPost]
        public async Task<APIResponse<String>> CreateOrder([FromForm] OrderRequest orderRequest)
        {
            orderRequest.LoggedInUserDetails = await _userEngine.GetRoleAndUserInviteGuid();
            var result = await _iOrderManager.CreateOrder(orderRequest);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> UploadDocument([FromForm] UploadOrderRequest uploadOrderRequest)
        {
            uploadOrderRequest.LoggedInUserDetails = await _userEngine.GetRoleAndUserInviteGuid();
            var result = await _iOrderManager.UploadOrderDocuments(uploadOrderRequest);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<GenericGridVM<OrderListVM>>> GetOrderList(PagingInfoVM request)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            var result = await _iOrderManager.GetOrderList(request, email);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<OrderDashboardCountResponse>> GetOrderDashboardCount(Guid userInviteGuid)
        {
            var result = await _iOrderManager.GetOrderDashboardCounts(userInviteGuid);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<OrderDetailResponse>> GetOrderDetailByGuid(Guid orderGuid)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            var result = await _iOrderManager.GetOrderDetailByGuid(orderGuid, email);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> UpdateIVRStatus(IVRStatusRequest request)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            request.Email = email;
            var result = await _iOrderManager.UpdateIVRStatus(request);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> UpdateOrderFormStatus(OrderFormStatusUpdateRequest request)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            request.Email = email;
            var result = await _iOrderManager.UpdateOrderFormStatus(request);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> UpdateOrderShippingDetails(UpdateOrderShippingDetailsRequest request)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            request.Email = email;
            var result = await _iOrderManager.UpdateOrderShippingDetails(request);
            return result;
        }

        [HttpPost]
        public async Task<IActionResult> DownloadDocuments([FromBody] DownloadDocumentsRequest request)
        {
            var result = await _iOrderManager.GetOrderDocumentsAsync(request);
            if (!result.IsSuccess)
            {
                HttpStatusCode statusCode = result.Status == APIStatus.NotFound ? HttpStatusCode.NotFound : HttpStatusCode.BadRequest;
                return StatusCode((int)statusCode,
                    new APIResponse<object>(statusCode, result.Status, null!, result.Message));
            }

            return new FileContentResult(result.FileBytes, "application/zip")
            {
                FileDownloadName = $"Order_{request.OrderId}_Documents.zip"
            };        
        }

        [HttpGet]
        public async Task<APIResponse<DocumentURLResponse>> GetOrderDocument(Guid id, string contentType)
        {
            var result = await _iOrderManager.GetOrderDocument(id, contentType);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<string>> DeleteOrderDocument(Guid id)
        {
            var loggedInUserDetails = await _userEngine.GetRoleAndUserInviteGuid();
            var result = await _iOrderManager.DeleteOrderDocument(id, (Guid)(loggedInUserDetails?.UserInviteGuid));
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> CreateOrderForm([FromForm] OrderFormCreateRequest request)
        {
            var result = await _iOrderManager.CreateOrderForm(request);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<bool>> ValidateReorderByGuid(Guid orderId)
        {
            var result = await _iOrderManager.ValidateReorderByGuid(orderId);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<List<OrderHistoryDetails>>> GetOrderHistoryDetails(Guid orderId)
        {
            var result = await _iOrderManager.GetOrderHistoryDetails(orderId);
            return result;
        }
    }
}
