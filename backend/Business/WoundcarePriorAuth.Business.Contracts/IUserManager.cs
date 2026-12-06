using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.HelpSupport;
using WoundcarePriorAuth.Data.ViewModels.SPModel;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IUserManager
    {
        Task<APIResponse<String>> InviteUser(InviteUserRequest request);
        Task<APIResponse<InviteUserDropdownsResponse>> InviteUserDropdowns();
        Task<APIResponse<GenericGridVM<UserInvitationListVM>>> GetUserInvitationList(PagingInfoVM request);
        Task<APIResponse<String>> UpdateInviteUser(InviteUserRequest request);
        Task<APIResponse<InviteUserDetailResponse>> GetInviteUserById(Guid id);
        Task<APIResponse<String>> DeleteInviteUser(Guid id, Guid LoggedInUserId);
        Task<APIResponse<String>> UpdateInviteUserStatus(InviteUserStatusUpdateRequest request);
        Task<APIResponse<InviteUserGridCountResponse>> GetInviteUserGridCount();
        Task<APIResponse<LoggedInUserDetail>> GetLoggedInUserDetail(string email, string whiteLabel);
        Task<APIResponse<List<UserMenuList>>> GetRoleWiseUserMenus(string email, string whiteLabel);
        Task<APIResponse<UserOperationPermissionResponse>> GetUserOperationPermissions(string email, string domain);
        Task<APIResponse<AcceptUserInvitationResponse>> AcceptUserInvitation(Guid userInvitationId);
        Task<APIResponse<String>> ResendUserInvitation(Guid UserInvitaionGUID);
        Task<APIResponse<String>> HelpSupportNotification(HelpSupportRequest request);
    }
}