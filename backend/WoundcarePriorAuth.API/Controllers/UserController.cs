using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.API.Attributes;
using WoundcarePriorAuth.API.Helper;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.HelpSupport;
using WoundcarePriorAuth.Data.ViewModels.SPModel;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class UserController : ControllerBase
    {
        private readonly IUserManager _iUserManager;
        public UserController(IUserManager iUserManager)
        {
            _iUserManager = iUserManager;
        }

        [HttpPost]
        public async Task<APIResponse<String>> InviteUser(InviteUserRequest request)
        {
            var result = await _iUserManager.InviteUser(request);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<InviteUserDropdownsResponse>> InviteUserDropdowns()
        {
            var result = await _iUserManager.InviteUserDropdowns();
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<GenericGridVM<UserInvitationListVM>>> GetUserInvitationList(PagingInfoVM request)
        {
            var result = await _iUserManager.GetUserInvitationList(request);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> UpdateInviteUser(InviteUserRequest request)
        {
            var result = await _iUserManager.UpdateInviteUser(request);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<InviteUserDetailResponse>> GetInviteUserById(Guid id)
        {
            var result = await _iUserManager.GetInviteUserById(id);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<String>> DeleteInviteUser(Guid id, Guid LoggedInUser)
        {
            var result = await _iUserManager.DeleteInviteUser(id, LoggedInUser);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> UpdateInviteUserStatus(InviteUserStatusUpdateRequest request)
        {
            var result = await _iUserManager.UpdateInviteUserStatus(request);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<InviteUserGridCountResponse>> GetInviteUserGridCount()
        {
            var result = await _iUserManager.GetInviteUserGridCount();
            return result;
        }

        [HttpGet]
        [SkipWhiteLabelValidationAttribute]
        public async Task<APIResponse<LoggedInUserDetail>> GetLoggedInUserDetail(string domain)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            var result = await _iUserManager.GetLoggedInUserDetail(email, domain);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<List<UserMenuList>>> GetRoleWiseUserMenus(string domain)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            var result = await _iUserManager.GetRoleWiseUserMenus(email, domain);
            return result;
        }

        [HttpGet]
        public async Task<APIResponse<UserOperationPermissionResponse>> GetUserOperationPermissions(string domain)
        {
            var email = ContextHelper.GetLoggedInUserEmailFromToken(HttpContext);
            var result = await _iUserManager.GetUserOperationPermissions(email, domain);
            return result;
        }

        [HttpGet]
        [AllowAnonymous]
        [SkipWhiteLabelValidationAttribute]
        public async Task<APIResponse<AcceptUserInvitationResponse>> AcceptUserInvitation(Guid userInvitationId)
        {
            var result = await _iUserManager.AcceptUserInvitation(userInvitationId);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> ResendUserInvitation(ResendUserInvitationRequest request)
        {
            var result = await _iUserManager.ResendUserInvitation(request.UserInvitaionGUID);
            return result;
        }

        [HttpPost]
        public async Task<APIResponse<String>> HelpSupportNotification(HelpSupportRequest request)
        {
            var result = await _iUserManager.HelpSupportNotification(request);
            return result;
        }
    }
}