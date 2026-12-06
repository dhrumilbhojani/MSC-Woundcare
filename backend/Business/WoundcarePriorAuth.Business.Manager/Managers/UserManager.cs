using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.Data;
using System.Net;
using System.Transactions;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Enums;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Dropdown;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.HelpSupport;
using WoundcarePriorAuth.Data.ViewModels.SPModel;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class UserManager : IUserManager
    {
        private readonly AzureExternalEntraEngine _azureExternalEntraEngine;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;
        private readonly IOrganizationRepository _iOrganizationRepository;
        private readonly IRoleRepository _iRoleRepository;
        private readonly IFacilityRepository _iFacilityRepository;
        private readonly IUserRepository _iUserRepository;
        private readonly IUserInvitationRepository _iUserInvitationRepository;
        private readonly IUserRoleRepository _iUserRoleRepository;
        private readonly IUserFacilityMappingRepository _iUserFacilityMappingRepository;
        private readonly IProviderRepository _iProviderRepository;
        private readonly IRoleAccessRightRepository _iRoleAccessRightRepository;
        private readonly IMenuRepository _iMenuRepository;
        private readonly IEmailTemplatesRepository _iEmailTemplatesRepository;
        private readonly AzureCommunicationEmailService _azureCommEmailService;
        private readonly IConfiguration _iConfiguration;
        private readonly IOperationPermissionRepository _iOperationPermissionRepository;
        private readonly IBlobManager _iBlobManager;
        private readonly UserEngine _userEngine;

        public UserManager(AzureExternalEntraEngine azureExternalEntraEngine, IWhiteLabelRepository iWhiteLabelRepository, IOrganizationRepository iOrganizationRepository, IRoleRepository iRoleRepository, IFacilityRepository iFacilityRepository, IUserRepository iUserRepository, IUserInvitationRepository iUserInvitationRepository,
                IUserRoleRepository iUserRoleRepository, IUserFacilityMappingRepository iUserFacilityMappingRepository, IProviderRepository iProviderRepository, IRoleAccessRightRepository iRoleAccessRightRepository,
                IMenuRepository IMenuRepository, AzureCommunicationEmailService azureCommEmailService, IEmailTemplatesRepository emailTemplatesRepository, IConfiguration iConfiguration, IOperationPermissionRepository iOperationPermissionRepository, IBlobManager iBlobManager, UserEngine userEngine)
        {
            _azureExternalEntraEngine = azureExternalEntraEngine;
            _iWhiteLabelRepository = iWhiteLabelRepository;
            _iFacilityRepository = iFacilityRepository;
            _iOrganizationRepository = iOrganizationRepository;
            _iRoleRepository = iRoleRepository;
            _iUserRepository = iUserRepository;
            _iUserInvitationRepository = iUserInvitationRepository;
            _iUserRoleRepository = iUserRoleRepository;
            _iUserFacilityMappingRepository = iUserFacilityMappingRepository;
            _iProviderRepository = iProviderRepository;
            _iRoleAccessRightRepository = iRoleAccessRightRepository;
            _iMenuRepository = IMenuRepository;
            _azureCommEmailService = azureCommEmailService;
            _iEmailTemplatesRepository = emailTemplatesRepository;
            _iConfiguration = iConfiguration;
            _iOperationPermissionRepository = iOperationPermissionRepository;
            _iBlobManager = iBlobManager;
            _userEngine = userEngine;
        }

        #region Invite User
        public async Task<APIResponse<String>> InviteUser(InviteUserRequest request)
        {
            var userInviteDetail = await _userEngine.GetRoleAndUserInviteGuid();
            if (userInviteDetail.UserInviteGuid == null)
            {
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
            }

            var validationResult = await ValidateInviteUserRequestAsync(request, userInviteDetail.WhiteLabelId, userInviteDetail.RoleId);
            request.LoggedInUserGuid = userInviteDetail.UserInviteGuid;
            if (!validationResult.IsValid)
            {
                LoggingHelper.LogError(validationResult.ErrorCode, validationResult.Message, nameof(InviteUser));
                return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{validationResult.ErrorCode} - {validationResult.Message}", null!);
            }
            NotificationModel notificationModel;
            using (var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled))
            {
                notificationModel = await CreateUserAndRelatedDataAsync(request, validationResult.WhiteLabel!, validationResult.Role!, validationResult.Organization!);
                await _iUserRepository.SaveChangesAysnc();
                scope.Complete();
            }

            if (notificationModel != null)
            {
                await _azureCommEmailService.SendTemplateEmail(notificationModel);
            }

            LoggingHelper.LogInfo(ConstantHelper.InviteUserSuccess, nameof(InviteUser));
            return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.InviteUserSuccess, null!);
        }
        #endregion

        #region Update Invite User
        public async Task<APIResponse<String>> UpdateInviteUser(InviteUserRequest request)
        {
            LoggingHelper.LogInfo(ConstantHelper.Log_UpdateInviteUser_Started, nameof(UpdateInviteUser));

            var userInviteDetail = await _userEngine.GetRoleAndUserInviteGuid();
            if (userInviteDetail.UserInviteGuid == null)
            {
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
            }
            request.LoggedInUserGuid = userInviteDetail.UserInviteGuid;
            var validationResult = await ValidateInviteUserUpdateRequestAsync(request, userInviteDetail.WhiteLabelId, userInviteDetail.RoleId);
            if (!validationResult.IsValid)
            {
                LoggingHelper.LogError(validationResult.ErrorCode, validationResult.Message, nameof(InviteUser));
                return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{validationResult.ErrorCode} -{validationResult.Message!}", null!);
            }

            var (whiteLabel, inviteUser, userRole, role, organization) = validationResult.Data!.Value;

            LoggingHelper.LogInfo(ConstantHelper.Log_UpdateInviteUser_UpdatingEntities, nameof(UpdateInviteUser));

            await UpdateInviteUserEntitiesAsync(request, inviteUser, userRole, role, organization, whiteLabel);

            LoggingHelper.LogInfo(ConstantHelper.Log_UpdateInviteUser_UpdatingFacilities, nameof(UpdateInviteUser));

            await UpdateUserFacilityMappingsAsync(userRole.Id, request.FacilityIds, whiteLabel.Id, request.LoggedInUserGuid, role);
            await _iUserInvitationRepository.SaveChangesAysnc();

            LoggingHelper.LogInfo($"{ConstantHelper.Log_UpdateInviteUser_Success} UserRoleId={userRole.Id}", nameof(UpdateInviteUser));
            return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.Log_UpdateInviteUser_Success, null!);
        }
        #endregion

        #region Get User Invitation List
        public async Task<APIResponse<GenericGridVM<UserInvitationListVM>>> GetUserInvitationList(PagingInfoVM request)
        {
            var whiteLabelDetails = await _userEngine.GetRoleAndUserInviteGuid();

            var validationResult = await GetUserInvitationListValidateAsync(whiteLabelDetails);
            if (validationResult != null && validationResult.Status == APIStatus.Failure.ToString())
            {
                return validationResult;
            }

            GenericGridVM<UserInvitationListVM> userInvitationList = await _iUserRepository.UserInvitationList(request, whiteLabelDetails.WhitelabelGuid);

            return new APIResponse<GenericGridVM<UserInvitationListVM>>(HttpStatusCode.OK, APIStatus.Success, userInvitationList, null!, null!);
        }
        #endregion

        # region Get Invite User By Id
        public async Task<APIResponse<InviteUserDetailResponse>> GetInviteUserById(Guid id)
        {
            var userInviteDetail = await _userEngine.GetRoleAndUserInviteGuid();
            if (userInviteDetail.UserInviteGuid == null)
            {
                return new APIResponse<InviteUserDetailResponse>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
            }

            var validationResult = await ValidateInviteUserFetchAsync(id, userInviteDetail.WhiteLabelId, userInviteDetail.RoleId);
            if (!validationResult.IsValid)
            {
                LoggingHelper.LogError(validationResult.ErrorCode, validationResult.Message, nameof(InviteUser));
                return new APIResponse<InviteUserDetailResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{validationResult.ErrorCode} - {validationResult.Message!}", null!);
            }
            var (inviteUser, userRole, role, organization) = validationResult.Data;

            var response = await BuildInviteUserDetailResponseAsync(inviteUser, userRole, role, organization);
            return new APIResponse<InviteUserDetailResponse>(HttpStatusCode.OK, APIStatus.Success, response, ConstantHelper.SuccessFullyFetch, null!);
        }
        #endregion

        #region  Get Invite User Dropdowns
        public async Task<APIResponse<InviteUserDropdownsResponse>> InviteUserDropdowns()
        {
            InviteUserDropdownsResponse inviteUserDropdownsResponse = new InviteUserDropdownsResponse();
            try
            {
                var whiteLabelDetails = await _userEngine.GetWhiteLabelDetails();
                if (whiteLabelDetails == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.InviteUserDropDownList.WhiteLabelNotFound, ConstantHelper.WhiteLabelNotFound, nameof(InviteUserDropdowns));

                    return new APIResponse<InviteUserDropdownsResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserInvitationList.WhiteLabelNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel)}", null!);
                }

                inviteUserDropdownsResponse.Organizations = await GetOrganizationsAsync(whiteLabelDetails.Id);
                inviteUserDropdownsResponse.Roles = await GetRolesAsync(whiteLabelDetails.Id);

                return new APIResponse<InviteUserDropdownsResponse>(HttpStatusCode.OK, APIStatus.Success, inviteUserDropdownsResponse, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.UnhandledError, nameof(InviteUserDropdowns), ex: ex);

                return new APIResponse<InviteUserDropdownsResponse>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
        #endregion

        #region Update Invite User Status
        public async Task<APIResponse<String>> UpdateInviteUserStatus(InviteUserStatusUpdateRequest request)
        {
            try
            {
                var inviteUser = await _iUserInvitationRepository.FindOneAsync(x => x.UnqGUID == request.InviteUserId && !x.IsDeleted);
                if (inviteUser == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.InviteUserStatusUpdate.InviteUserNotFound, ConstantHelper.InviteUserNotFound, nameof(UpdateInviteUserStatus), request.LoggedInUserId);

                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.InviteUserStatusUpdate.InviteUserNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.User)}", null!);
                }

                inviteUser.IsActive = request.IsActive;
                inviteUser.UpdatedBy = request.LoggedInUserId;
                inviteUser.UpdatedOn = DateTime.UtcNow;
                _iUserInvitationRepository.Update(inviteUser);
                await _iUserInvitationRepository.SaveChangesAysnc();
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, "Status Updated", null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.InviteUserStatusUpdateFailed, nameof(UpdateInviteUserStatus), request.LoggedInUserId, ex);

                return new APIResponse<string>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.InviteUserStatusUpdateFailed}",
                    null!
                );
            }
        }
        #endregion

        #region Delete Invite User
        public async Task<APIResponse<String>> DeleteInviteUser(Guid id, Guid loggedInUserId)
        {
            try
            {
                var userInviteDetail = await _userEngine.GetRoleAndUserInviteGuid();
                if (userInviteDetail.UserInviteGuid == null)
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                var operationPermission = await GetUserOperationPermissions(userInviteDetail.WhiteLabelId, userInviteDetail.RoleId);
                if (!operationPermission.Any(x => x.OperationName == UserOperationPermissions.DeleteUser.ToString()))
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                var inviteUser = await _iUserInvitationRepository.FindOneAsync(x => x.UnqGUID == id);
                if (inviteUser == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.DeleteInviteUser.InviteUserNotFound, ConstantHelper.InviteUserNotFound, nameof(DeleteInviteUser), loggedInUserId);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.User), null!);
                }

                if (inviteUser.WhiteLabelId != userInviteDetail.WhiteLabelId)
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                SoftDelete(inviteUser, loggedInUserId);
                _iUserInvitationRepository.Update(inviteUser);

                var userRole = await _iUserRoleRepository.FindOneAsync(x => x.UserInviteId == inviteUser.Id && x.IsDeleted == false);
                if (userRole != null)
                {
                    SoftDelete(userRole, loggedInUserId);
                    _iUserRoleRepository.Update(userRole);

                    var provider = await _iProviderRepository.FindOneAsync(x => x.UserRoleId == userRole.Id && !x.IsDeleted);
                    if (provider != null)
                    {
                        SoftDelete(provider, loggedInUserId);
                        _iProviderRepository.Update(provider);
                    }

                    var facilityMappings = await _iUserFacilityMappingRepository.FindAsync(x => x.UserRoleId == userRole.Id && !x.IsDeleted);
                    foreach (var mapping in facilityMappings)
                    {
                        SoftDelete(mapping, loggedInUserId);
                        _iUserFacilityMappingRepository.Update(mapping);
                    }
                }

                await _iUserInvitationRepository.SaveChangesAysnc();

                var remaining = await _iUserInvitationRepository.FindAsync(x => x.Email == inviteUser.Email && !x.IsDeleted);
                if (remaining.Any())
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.DeleteUserSuccess, null!);
                }
                else
                {
                    await DeactivateUserAndRemoveFromEntra(inviteUser.Email!, loggedInUserId);
                }
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.DeleteUserSuccess, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.DeleteInviteUser.InviteUserDeleteFailed, ConstantHelper.InviteUserDeleteFailed, nameof(DeleteInviteUser), loggedInUserId, ex);

                return new APIResponse<string>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.DeleteInviteUser.InviteUserDeleteFailed} - {ConstantHelper.InviteUserDeleteFailed}",
                    null!
                );
            }
        }
        #endregion

        #region Get Logged In User Detail
        public async Task<APIResponse<LoggedInUserDetail>> GetLoggedInUserDetail(string email, string domain)
        {
            try
            {
                var whiteLabel = await GetWhiteLabelByDomainAsync(domain);
                if (whiteLabel == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.LoggedInUser.DomainNotFound, ConstantHelper.DomainNotFound, nameof(GetLoggedInUserDetail));
                    return new APIResponse<LoggedInUserDetail>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.LoggedInUser.DomainNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.Domain)}", null);
                }

                var userInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.Email == email && x.WhiteLabelId == whiteLabel.Id && !x.IsDeleted && x.IsInvitationAccepted && x.IsActive == true);
                if (userInvitation == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.LoggedInUser.UserNotFound, ConstantHelper.UserNotFound, nameof(GetLoggedInUserDetail));
                    return new APIResponse<LoggedInUserDetail>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.LoggedInUser.UserNotFound} - {ConstantHelper.UserNotFound}", null!);
                }

                LoggedInUserDetail loggedInUserDetail = new LoggedInUserDetail
                {
                    FirstName = userInvitation.FirstName,
                    LastName = userInvitation.LastName,
                    PhoneNumber = userInvitation.Phone,
                    Email = userInvitation.Email,
                    InviteUserGuid = userInvitation.UnqGUID,
                    OrganizationId = userInvitation.OrganizationId,
                    DomainName = domain,
                    WhiteLabelGuid = whiteLabel.UnqGUID
                };

                var userRole = await _iUserRoleRepository.All().Include(a => a.User).Where(x => x.UserInviteId == userInvitation.Id && !x.IsDeleted).FirstOrDefaultAsync();
                if (userRole != null)
                {
                    var role = await _iRoleRepository.FindOneAsync(x => x.Id == userRole.RoleId && !x.IsDeleted);
                    if (role != null)
                    {
                        loggedInUserDetail.RoleName = role.RoleName;
                    }
                    loggedInUserDetail.UserGuid = userRole.User?.UnqGUID;
                }
                return new APIResponse<LoggedInUserDetail>(HttpStatusCode.OK, APIStatus.Success, loggedInUserDetail, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.UnhandledError, nameof(GetLoggedInUserDetail), ex: ex);

                return new APIResponse<LoggedInUserDetail>(HttpStatusCode.InternalServerError, APIStatus.Failure, null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.UnhandledError}", null!);
            }
        }
        #endregion

        #region Get role wise user menu list
        public async Task<APIResponse<List<UserMenuList>>> GetRoleWiseUserMenus(string email, string domain)
        {
            try
            {
                var whiteLabel = await GetWhiteLabelByDomainAsync(domain);
                if (whiteLabel == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.RoleWiseUserMenu.DomainNotFound, ConstantHelper.DomainNotFound, nameof(GetRoleWiseUserMenus));

                    return new APIResponse<List<UserMenuList>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.RoleWiseUserMenu.DomainNotFound} - {ConstantHelper.DomainNotFound}", null);
                }

                var userInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.Email == email && x.WhiteLabelId == whiteLabel.Id && !x.IsDeleted && x.IsInvitationAccepted && x.IsActive == true);
                if (userInvitation == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.RoleWiseUserMenu.UserNotFound, ConstantHelper.UserNotFound, nameof(GetRoleWiseUserMenus));
                    return new APIResponse<List<UserMenuList>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.RoleWiseUserMenu.UserNotFound} - {ConstantHelper.UserNotFound}", null!);
                }

                var userRole = await _iUserRoleRepository.FindOneAsync(x => x.UserInviteId == userInvitation.Id && !x.IsDeleted);
                if (userRole == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.RoleWiseUserMenu.UserRoleNotFound, ConstantHelper.UserRoleNotFound, nameof(GetRoleWiseUserMenus));
                    return new APIResponse<List<UserMenuList>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.RoleWiseUserMenu.UserRoleNotFound} - {ConstantHelper.UserRoleNotFound}", null!);
                }

                var roleRights = await _iRoleAccessRightRepository.All().Include(y => y.Menu).Where(x => x.WhiteLabelId == whiteLabel.Id && x.RoleId == userRole.RoleId && !x.IsDeleted && x.Menu != null).ToListAsync();
                List<UserMenuList> userMenuLists = new List<UserMenuList>();
                foreach (var menus in roleRights)
                {
                    UserMenuList userMenuList = new UserMenuList()
                    {
                        MenuName = menus.Menu?.MenuName,
                        ComponentName = menus.Menu?.ComponentName,
                        IsSidebarMenu = menus.Menu?.IsSideBarMenu,
                        PathName = menus.Menu?.PathName,
                        Icon = menus.Menu?.Icon,
                        MenuOrder = menus.Menu?.MenuOrder,
                        SidebarPathname = menus?.Menu?.SidebarPathname
                    };
                    userMenuLists.Add(userMenuList);
                }
                return new APIResponse<List<UserMenuList>>(HttpStatusCode.OK, APIStatus.Success, userMenuLists, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.UnhandledError, nameof(GetRoleWiseUserMenus), ex: ex);

                return new APIResponse<List<UserMenuList>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
        #endregion

        #region Get user operation permission list
        public async Task<APIResponse<UserOperationPermissionResponse>> GetUserOperationPermissions(string email, string domain)
        {
            try
            {
                var whiteLabel = await GetWhiteLabelByDomainAsync(domain);
                if (whiteLabel == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.UserOperationPermissions.DomainNotFound, ConstantHelper.DomainNotFound, nameof(GetUserOperationPermissions));
                    return new APIResponse<UserOperationPermissionResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserOperationPermissions.DomainNotFound} - {ConstantHelper.DomainNotFound}", null!);
                }

                var userInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.Email == email && x.WhiteLabelId == whiteLabel.Id && !x.IsDeleted && x.IsInvitationAccepted && x.IsActive == true);
                if (userInvitation == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.UserOperationPermissions.UserNotFound, ConstantHelper.UserNotFound, nameof(GetUserOperationPermissions));
                    return new APIResponse<UserOperationPermissionResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserOperationPermissions.UserNotFound} - {ConstantHelper.UserNotFound}", null!);
                }

                var userRole = await _iUserRoleRepository.FindOneAsync(x => x.UserInviteId == userInvitation.Id && !x.IsDeleted);
                if (userRole == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.UserOperationPermissions.UserRoleNotFound, ConstantHelper.UserRoleNotFound, nameof(GetUserOperationPermissions));
                    return new APIResponse<UserOperationPermissionResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserOperationPermissions.UserRoleNotFound} - {ConstantHelper.UserRoleNotFound}", null!);
                }

                var operationPermissions = await _iOperationPermissionRepository.Find(x => x.WhiteLabelId == whiteLabel.Id && !x.IsDeleted && x.RoleId == userRole.RoleId).ToListAsync();
                var permissionNames = operationPermissions.Select(x => x.OperationName).ToHashSet();

                UserOperationPermissionResponse userOperationPermissionResponse = new UserOperationPermissionResponse
                {
                    InviteUser = permissionNames.Contains(UserOperationPermissions.InviteUser.ToString()),
                    CreateOrder = permissionNames.Contains(UserOperationPermissions.CreateOrder.ToString()),
                    UpdateOrderStatus = permissionNames.Contains(UserOperationPermissions.UpdateOrderStatus.ToString()),
                    ViewOrder = permissionNames.Contains(UserOperationPermissions.ViewOrder.ToString()),
                    DeleteUser = permissionNames.Contains(UserOperationPermissions.DeleteUser.ToString()),
                    EditUser = permissionNames.Contains(UserOperationPermissions.EditUser.ToString()),
                    ViewUser = permissionNames.Contains(UserOperationPermissions.ViewUser.ToString()),
                    ResendUserInvitation = permissionNames.Contains(UserOperationPermissions.ResendUserInvitation.ToString()),
                    Reorder = permissionNames.Contains(UserOperationPermissions.Reorder.ToString()),
                    OrderPriceVisible = permissionNames.Contains(UserOperationPermissions.OrderPriceVisible.ToString()),
                    SubTotalPriceVisible = permissionNames.Contains(UserOperationPermissions.SubTotalPriceVisible.ToString()),
                    DiscountRateVisible = permissionNames.Contains(UserOperationPermissions.DiscountRateVisible.ToString()),
                    TotalPriceVisible = permissionNames.Contains(UserOperationPermissions.TotalPriceVisible.ToString()),
                    DiscountPriceVisible = permissionNames.Contains(UserOperationPermissions.DiscountPriceVisible.ToString()),
                };

                return new APIResponse<UserOperationPermissionResponse>(HttpStatusCode.OK, APIStatus.Success, userOperationPermissionResponse, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.UnhandledError, nameof(GetUserOperationPermissions), ex: ex);

                return new APIResponse<UserOperationPermissionResponse>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
        #endregion

        #region Get Invite User Grid Count
        public async Task<APIResponse<InviteUserGridCountResponse>> GetInviteUserGridCount()
        {
            try
            {
                var whiteLabelDetails = await _userEngine.GetRoleAndUserInviteGuid();
                if (whiteLabelDetails == null || whiteLabelDetails.WhitelabelGuid == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.InviteUserGrid.WhiteLabelNotFound, ConstantHelper.WhiteLabelNotFound, nameof(GetInviteUserGridCount));
                    return new APIResponse<InviteUserGridCountResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.InviteUserGrid.WhiteLabelNotFound} - {ConstantHelper.WhiteLabelNotFound}", null!);
                }

                var permissionResult = await ValidateUserGridViewPermissionAsync(whiteLabelDetails.WhiteLabelId, whiteLabelDetails.RoleId);

                if (permissionResult != null && permissionResult.Status == APIStatus.Failure.ToString())
                {
                    return new APIResponse<InviteUserGridCountResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserInvitationList.InvalidRequest} - {ConstantHelper.InvalidRequest}", null!);
                }

                var inviteUsers = await _iUserInvitationRepository.FindAsync(x => x.WhiteLabelId == whiteLabelDetails.WhiteLabelId && !x.IsDeleted);
                var inviteUserList = inviteUsers.ToList();

                var response = new InviteUserGridCountResponse
                {
                    TotalUser = inviteUserList.Count,
                    AcceptedUser = inviteUserList.Count(x => x.IsInvitationAccepted && x.IsActive == true),
                    PendingUser = inviteUserList.Count(x => !x.IsInvitationAccepted),
                    InactiveUser = inviteUserList.Count(x => x.IsInvitationAccepted && x.IsActive == false)
                };
                return new APIResponse<InviteUserGridCountResponse>(HttpStatusCode.OK, APIStatus.Success, response, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.UnhandledError, nameof(GetInviteUserGridCount), ex: ex);

                return new APIResponse<InviteUserGridCountResponse>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
        #endregion

        #region Accept User Invitation
        public async Task<APIResponse<AcceptUserInvitationResponse>> AcceptUserInvitation(Guid userInvitationId)
        {
            try
            {
                if (userInvitationId == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.AcceptUserInvitation.InvalidRequest, ConstantHelper.InvalidRequest, nameof(AcceptUserInvitation));
                    return new APIResponse<AcceptUserInvitationResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.AcceptUserInvitation.InvalidRequest} - {ConstantHelper.InvalidRequest}", null!);
                }

                var objUserInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.UnqGUID == userInvitationId);
                if (objUserInvitation == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.AcceptUserInvitation.UserNotFound, ConstantHelper.DataNotFound, nameof(AcceptUserInvitation));
                    return new APIResponse<AcceptUserInvitationResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.AcceptUserInvitation.UserNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.User)}", null!);
                }

                if (objUserInvitation.IsInvitationAccepted)
                {

                    return new APIResponse<AcceptUserInvitationResponse>(HttpStatusCode.OK, APIStatus.Success, new AcceptUserInvitationResponse
                    {
                        ChangePasswordFlow = false
                    }, ConstantHelper.InvitationAlreadyAccept, null!);
                }

                objUserInvitation.IsInvitationAccepted = true;
                objUserInvitation.IsActive = true;
                objUserInvitation.OnboardingDate = DateTime.UtcNow;
                objUserInvitation.UpdatedOn = DateTime.UtcNow;

                _iUserInvitationRepository.Update(objUserInvitation);
                await _iUserInvitationRepository.SaveChangesAysnc();

                return new APIResponse<AcceptUserInvitationResponse>(HttpStatusCode.OK, APIStatus.Success, new AcceptUserInvitationResponse
                {
                    ChangePasswordFlow = true
                }, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.UnhandledError, nameof(AcceptUserInvitation), ex: ex);

                return new APIResponse<AcceptUserInvitationResponse>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.UnhandledException} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
        #endregion

        #region Resend User Invitation
        public async Task<APIResponse<String>> ResendUserInvitation(Guid userInvitaionGUID)
        {
            try
            {
                if (userInvitaionGUID == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ResendInviteUser.InvalidRequest, ConstantHelper.NotValidRequest, nameof(ResendUserInvitation));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.ResendInviteUser.InvalidRequest} - {ConstantHelper.NotValidRequest}", null!);
                }

                var whiteLabelDetails = await _userEngine.GetWhiteLabelDetails();

                if (whiteLabelDetails == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ResendInviteUser.WhiteLabelNotFound, ConstantHelper.DataNotFound, nameof(ResendUserInvitation));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.ResendInviteUser.WhiteLabelNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel)}", null!);
                }

                var objUserInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.UnqGUID == userInvitaionGUID && !x.IsDeleted);

                if (objUserInvitation == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ResendInviteUser.UserInvitationNotFound, ConstantHelper.DataNotFound, nameof(ResendUserInvitation));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.ResendInviteUser.UserInvitationNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.User)}", null!);
                }

                if (objUserInvitation.IsActive == true)
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.UserAlreadyActive, null!);
                }

                var userRoles = await _iUserRoleRepository.FindOneAsync(x => x.UserInviteId == objUserInvitation.Id && x.IsActive && !x.IsDeleted);
                if (userRoles == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ResendInviteUser.UserRoleNotFound, ConstantHelper.DataNotFound, nameof(ResendUserInvitation));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.ResendInviteUser.UserRoleNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.UserRole)}", null!);
                }

                var user = await _iUserRepository.FindOneAsync(x => x.Id == userRoles.UserId && x.IsActive == true && !x.IsDeleted);
                if (user == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ResendInviteUser.UserNotFound, ConstantHelper.DataNotFound, nameof(ResendUserInvitation));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.ResendInviteUser.UserNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.User)}", null!);
                }

                NotificationTags tagNotifications = new();
                var notificationModel = new NotificationModel();
                var blobPath = $"{whiteLabelDetails.UnqGUID}/{whiteLabelDetails.LogoUrl}";
                var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{whiteLabelDetails.UnqGUID}/{whiteLabelDetails.LogoUrl}", forceDownload: false);

                var userAlreadyRegister = await _iUserInvitationRepository.AnyAsync(x => x.Email == objUserInvitation.Email && x.IsInvitationAccepted && !x.IsDeleted);
                var invitationQueryParams = new Dictionary<string, string>
                                            {
                                                { "guid", objUserInvitation.UnqGUID.ToString() }
                                            };
                if (userAlreadyRegister)
                {
                    tagNotifications = new()
                    {
                        FirstName = objUserInvitation.FirstName,
                        InvitationLink = _azureCommEmailService.BuildTenantLink(whiteLabelDetails, "invitation", invitationQueryParams),
                        WhiteLabelLogoURL = whiteLabelLogoURL,
                        WhiteLabelName = whiteLabelDetails?.Name,
                        SupportEmail = $"{_iConfiguration["SupportEmail"]}"
                    };

                    notificationModel = new NotificationModel
                    {
                        TemplateName = EmailTemplate.ExistingUserWhitelabelAssignment.ToString(),
                        FromEmailAddress = whiteLabelDetails?.SenderEmail,
                        To = objUserInvitation.Email,
                        ReplyTo = whiteLabelDetails?.ReplyTo,
                        NotificationTags = tagNotifications
                    };
                }
                else
                {
                    var newTempPassword = await _azureExternalEntraEngine.RegenerateTemporaryPassword(user.EntraUserId);
                    tagNotifications = new()
                    {
                        FirstName = objUserInvitation.FirstName,
                        InvitationLink = _azureCommEmailService.BuildTenantLink(whiteLabelDetails, "invitation", invitationQueryParams),
                        Password = newTempPassword,
                        WhiteLabelLogoURL = whiteLabelLogoURL,
                        WhiteLabelName = whiteLabelDetails?.Name,
                        SupportEmail = $"{_iConfiguration["SupportEmail"]}"
                    };

                    notificationModel = new NotificationModel
                    {
                        TemplateName = EmailTemplate.NewUserOnboard.ToString(),
                        To = objUserInvitation.Email,
                        FromEmailAddress = whiteLabelDetails.SenderEmail,
                        ReplyTo = whiteLabelDetails?.ReplyTo,
                        NotificationTags = tagNotifications
                    };
                }

                await _azureCommEmailService.SendTemplateEmail(notificationModel);

                objUserInvitation.InviteCount = (objUserInvitation.InviteCount ?? 0) + 1;
                objUserInvitation.LastInviteSentOn = DateTime.UtcNow;

                _iUserInvitationRepository.Update(objUserInvitation);
                await _iUserInvitationRepository.SaveChangesAysnc();

                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.EmailSentSuccess, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.ResendInviteUser.ResendInvitationFailed, ConstantHelper.UnhandledError, nameof(ResendUserInvitation), ex: ex);

                return new APIResponse<string>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.ResendInviteUser.ResendInvitationFailed} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
        #endregion

        #region Help and support notification
        public async Task<APIResponse<String>> HelpSupportNotification(HelpSupportRequest request)
        {
            var userInviteDetail = await _userEngine.GetRoleAndUserInviteGuid();
            if (userInviteDetail == null || string.IsNullOrEmpty(userInviteDetail.LoggedInUserEmail))
            {
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.User), null!);
            }
            NotificationTags tagNotifications = new();
            var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{userInviteDetail.WhitelabelGuid}/{userInviteDetail.WhitelabelLogoUrl!}", forceDownload: false);
            var notificationModel = new NotificationModel();

            tagNotifications = new()
            {
                WhiteLabelLogoURL = whiteLabelLogoURL,
                Comment = request.Description,
                Subject = request.Subject,
                Email = userInviteDetail.LoggedInUserEmail,
                Fullname = string.Concat(userInviteDetail!.InviteUserFirstName, " ", userInviteDetail.InviteUserLastName),
                CompanyName = userInviteDetail.WhitelabelName
            };

            notificationModel = new NotificationModel
            {
                TemplateName = EmailTemplate.HelpAndSupport.ToString(),
                To = $"{_iConfiguration["SupportEmail"]}",
                FromEmailAddress = userInviteDetail.SenderEmail,
                NotificationTags = tagNotifications
            };
            await _azureCommEmailService.SendTemplateEmail(notificationModel);
            return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, MessageConstantHelper.HelpSendSuccessfully, null!);
        }
        #endregion

        #region Private method

        #region Get whitelabel by domain
        private async Task<WhiteLabel?> GetWhiteLabelByDomainAsync(string domain)
        {
            return await _iWhiteLabelRepository.FindOneAsync(x => x.Domain == domain && x.IsActive && !x.IsDeleted);
        }
        #endregion

        #region Get orginization list
        private async Task<List<OrganizationFacilityMappingVM>> GetOrganizationsAsync(long whiteLabelId)
        {
            try
            {
                var organizations = await _iOrganizationRepository.FindAsync(x => x.WhiteLabelId == whiteLabelId && x.IsActive && !x.IsDeleted);
                var result = new List<OrganizationFacilityMappingVM>();
                foreach (var org in organizations)
                {
                    var facilities = await _iFacilityRepository.FindAsync(x => x.OrganizationId == org.Id && !x.IsDeleted);

                    result.Add(new OrganizationFacilityMappingVM
                    {
                        Name = org.OrgName!,
                        UnqGUID = org.UnqGUID,
                        Facilities = facilities.Select(facility => new DropdownVM
                        {
                            Name = facility.Name!,
                            UnqGUID = facility.UnqGUID
                        }).ToList()
                    });
                }
                return result;
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Facility.FetchFailed, ConstantHelper.Facility_FetchFailed, nameof(GetOrganizationsAsync), ex: ex);

                throw;
            }
        }
        #endregion

        #region Get Role list
        private async Task<List<DropdownVM>> GetRolesAsync(long whiteLabelId)
        {
            try
            {
                var roles = await _iRoleRepository.FindAsync(x => x.WhiteLabelId == whiteLabelId && x.IsActive && !x.IsDeleted);
                return roles.Select(x => new DropdownVM
                {
                    Name = x.RoleName!,
                    UnqGUID = x.UnqGUID
                }).ToList();
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Role.FetchFailed, ConstantHelper.Facility_FetchFailed, nameof(GetRolesAsync), ex: ex);
                throw;
            }
        }
        #endregion

        #region Get Facility list
        private async Task<List<DropdownVM>> GetFacilitiesAsync(long whiteLabelId)
        {
            var facilities = await _iFacilityRepository.FindAsync(x => x.WhiteLabelId == whiteLabelId && x.IsActive && !x.IsDeleted);
            return facilities.Select(x => new DropdownVM
            {
                Name = x.Name!,
                UnqGUID = x.UnqGUID
            }).ToList();
        }
        #endregion

        #region Create User And Related Data
        private async Task<NotificationModel> CreateUserAndRelatedDataAsync(InviteUserRequest request, WhiteLabelDetailResponse whiteLabel, Role role, Data.DBModels.Organization organization)
        {
            string? sendPassword = null;
            var isOrganizationRequired = role.RoleName == UserRoles.OfficeManager.GetDisplayName() || role.RoleName == UserRoles.HealthcareProvider.GetDisplayName();

            var loggedInUserDetails = await _userEngine.GetRoleAndUserInviteGuid();
            request.LoggedInUserGuid = loggedInUserDetails.UserInviteGuid;

            var user = await _iUserRepository.FindOneAsync(x => x.Email == request.Email && !x.IsDeleted);
            if (user == null)
            {
                var azureResponse = await CreateAzureUserAsync(request);
                sendPassword = azureResponse.Password;

                user = new Data.DBModels.User
                {
                    UnqGUID = Guid.NewGuid(),
                    FirstName = request.FirstName?.Trim(),
                    LastName = request.LastName?.Trim(),
                    Email = request.Email?.Trim()!,
                    PhoneNumber = request.Phone,
                    EntraUserId = azureResponse.UserAzureId,
                    CreatedBy = request.LoggedInUserGuid,
                    CreatedOn = DateTime.UtcNow,
                    UserName = $"{request.FirstName}{request.LastName}",
                    IsActive = true
                };
                _iUserRepository.Add(user);
            }

            // 3️⃣ Add invitation
            var invitation = new UserInvitation
            {
                UnqGUID = Guid.NewGuid(),
                FirstName = request.FirstName?.Trim(),
                LastName = request.LastName?.Trim(),
                Email = request.Email?.Trim(),
                Phone = request.Phone,
                RoleId = role.Id,
                OrganizationId = isOrganizationRequired ? organization.Id : null,
                Facilities = request.FacilityIds != null ? string.Join(",", request.FacilityIds) : null,
                WhiteLabelId = whiteLabel.Id,
                CreatedBy = request.LoggedInUserGuid,
                CreatedOn = DateTime.UtcNow
            };
            _iUserInvitationRepository.Add(invitation);

            // 4️⃣ Add role
            var userRole = new UserRole
            {
                UnqGUID = Guid.NewGuid(),
                User = user,
                RoleId = role.Id,
                UserInvitation = invitation,
                OrganizationId = isOrganizationRequired ? organization.Id : null,
                WhiteLabelId = whiteLabel.Id,
                CreatedBy = request.LoggedInUserGuid,
                CreatedOn = DateTime.UtcNow,
                IsActive = true
            };
            _iUserRoleRepository.Add(userRole);

            // 5️⃣ Map facilities
            if (isOrganizationRequired && request.FacilityIds != null && request.FacilityIds.Any())
            {
                var facilities = await _iFacilityRepository.Find(f => request.FacilityIds.Contains(f.UnqGUID) && f.WhiteLabelId == whiteLabel.Id && !f.IsDeleted).ToListAsync();
                foreach (var facility in facilities)
                {
                    if (facility != null)
                    {
                        _iUserFacilityMappingRepository.Add(new UserFacilityMapping
                        {
                            UnqGUID = Guid.NewGuid(),
                            FacilityId = facility.Id,
                            UserRole = userRole,
                            CreatedBy = request.LoggedInUserGuid,
                            CreatedOn = DateTime.UtcNow
                        });
                    }
                }
            }

            // 6️⃣ Add provider if applicable
            if (role.RoleName == UserRoles.HealthcareProvider.GetDisplayName())
            {
                _iProviderRepository.Add(new Provider
                {
                    UnqGUID = Guid.NewGuid(),
                    UserRole = userRole,
                    PhysicianNPI = request.PhysicianNPI,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Email = request.Email,
                    Phone = request.Phone,
                    Title = request.Title,
                    Org = organization.OrgName,
                    ShippingAddress = request.Address,
                    WhiteLabelId = whiteLabel.Id,
                    CreatedBy = request.LoggedInUserGuid,
                    PhysicanPTAN = request.PhysicianPTAN
                });
            }

            //Email section
            string templateName;
            NotificationTags tagNotifications = new();
            var blobPath = $"{whiteLabel.UnqGUID}/{whiteLabel.LogoUrl}";

            var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{whiteLabel.UnqGUID}/{whiteLabel.LogoUrl}", forceDownload: false);
            var notificationModel = new NotificationModel();

            var invitationQueryParams = new Dictionary<string, string>
                                            {
                                                { "guid", invitation.UnqGUID.ToString() }
                                            };
            if (sendPassword == null)
            {
                tagNotifications = new()
                {
                    FirstName = request.FirstName,
                    InvitationLink = _azureCommEmailService.BuildTenantLink(whiteLabel, "invitation", invitationQueryParams),
                    WhiteLabelLogoURL = whiteLabelLogoURL,
                    WhiteLabelName = whiteLabel?.Name,
                    SupportEmail = $"{_iConfiguration["SupportEmail"]}"
                };

                templateName = EmailTemplate.ExistingUserWhitelabelAssignment.ToString();
            }
            else
            {
                tagNotifications = new()
                {
                    FirstName = request.FirstName,
                    InvitationLink = _azureCommEmailService.BuildTenantLink(whiteLabel, "invitation", invitationQueryParams),
                    Password = sendPassword,
                    WhiteLabelLogoURL = whiteLabelLogoURL,
                    WhiteLabelName = whiteLabel?.Name,
                    SupportEmail = $"{_iConfiguration["SupportEmail"]}"
                };

                templateName = EmailTemplate.NewUserOnboard.ToString();

            }

            return new NotificationModel
            {
                TemplateName = templateName,
                FromEmailAddress = whiteLabel.SenderEmail,
                To = request.Email,
                ReplyTo = whiteLabel?.ReplyTo,
                NotificationTags = tagNotifications

            };

        }
        #endregion

        #region Validate Invite User Request
        private async Task<(bool IsValid, string ErrorCode, string Message, WhiteLabelDetailResponse? WhiteLabel, Role? Role, Data.DBModels.Organization Organization)> ValidateInviteUserRequestAsync(InviteUserRequest request, long? whitelabelId, long? roleId)
        {
            var whiteLabelDetails = await _userEngine.GetWhiteLabelDetails();
            if (whiteLabelDetails == null)
            {
                return (false, ApiErrorCodes.InviteUser.WhiteLabelNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null, null, null);
            }

            var operationPermission = await GetUserOperationPermissions(whitelabelId, roleId);
            if (!operationPermission.Any(x => x.OperationName == UserOperationPermissions.InviteUser.ToString()))
            {
                return (false, ApiErrorCodes.InviteUser.WhiteLabelNotFound, ConstantHelper.NotValidRequest, null, null, null)!;
            }

            var existingInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.Email == request.Email && x.WhiteLabelId == whiteLabelDetails.Id && !x.IsDeleted);
            if (existingInvitation != null)
            {
                return (false, ApiErrorCodes.InviteUser.UserAlreadyExists, string.Format(ConstantHelper.AlreadyExist, ConstantHelper.User), null, null, null);
            }

            var role = await _iRoleRepository.FindOneAsync(x => x.UnqGUID == request.Role && x.WhiteLabelId == whiteLabelDetails.Id && !x.IsDeleted);
            if (role == null)
            {
                return (false, ApiErrorCodes.InviteUser.RoleNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Role), null, null, null);
            }

            var organization = new Data.DBModels.Organization();
            if (role.RoleName == UserRoles.OfficeManager.GetDisplayName() || role.RoleName == UserRoles.HealthcareProvider.GetDisplayName())
            {
                organization = await _iOrganizationRepository.FindOneAsync(x => x.UnqGUID == request.OrganizationId && x.WhiteLabelId == whiteLabelDetails.Id && !x.IsDeleted);
                if (organization == null)
                {
                    return (false, ApiErrorCodes.InviteUser.OrganizationNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Organization), null, null, null);
                }
            }

            return (true, string.Empty, ConstantHelper.SuccessfullValidation, whiteLabelDetails, role, organization);
        }
        #endregion

        #region Create Azure User
        private async Task<AzureEntraUserResponse> CreateAzureUserAsync(InviteUserRequest request)
        {
            LoggingHelper.LogInfo(ConstantHelper.AzureWhitelabelUserCreationStarted, nameof(CreateAzureUserAsync));
            var response = await _azureExternalEntraEngine.AddUserAzureEntra(new AzureEntraUserAddRequest
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email
            });

            LoggingHelper.LogInfo(ConstantHelper.AzureWhitelabelUserCreated, nameof(CreateAzureUserAsync));
            return response;
        }
        #endregion

        #region Update User Facility Mappings
        private async Task UpdateUserFacilityMappingsAsync(long userRoleId, IEnumerable<Guid>? newFacilityIds, long whiteLabelId, Guid? loggedInUserGuid, Role role)
        {
            LoggingHelper.LogInfo($"{ConstantHelper.Log_UpdateFacility_Started} UserRoleId={userRoleId}", nameof(UpdateUserFacilityMappingsAsync));

            var isOrganizationRequired = role.RoleName == UserRoles.OfficeManager.GetDisplayName() || role.RoleName == UserRoles.HealthcareProvider.GetDisplayName();
            // Get existing mappings for this user role
            var existingMappings = await _iUserFacilityMappingRepository.FindAsync(x => x.UserRoleId == userRoleId && !x.IsDeleted, x => x.Facility!);

            var existingFacilityIds = existingMappings.Where(x => x.Facility != null).Select(x => x.Facility!.UnqGUID).ToList();

            var newFacilityList = newFacilityIds?.ToList() ?? new List<Guid>();

            // 1️⃣ Find facilities to add (in new list but not in existing)
            var facilitiesToAdd = newFacilityList.Except(existingFacilityIds);

            LoggingHelper.LogInfo(ConstantHelper.Log_UpdateFacility_Adding, nameof(UpdateUserFacilityMappingsAsync));

            var validFacilities = _iFacilityRepository.Find(f => facilitiesToAdd.Contains(f.UnqGUID) && f.WhiteLabelId == whiteLabelId && !f.IsDeleted);

            if (isOrganizationRequired)
            {
                foreach (var facility in validFacilities)
                {
                    if (facility != null)
                    {
                        _iUserFacilityMappingRepository.Add(new UserFacilityMapping
                        {
                            UnqGUID = Guid.NewGuid(),
                            FacilityId = facility.Id,
                            UserRoleId = userRoleId,
                            CreatedBy = loggedInUserGuid
                        });
                    }
                }
            }

            // 2️⃣ Find facilities to remove (in existing but not in new list)
            var facilitiesToRemove = isOrganizationRequired ? existingFacilityIds.Except(newFacilityList) : existingFacilityIds;
            LoggingHelper.LogInfo(ConstantHelper.Log_UpdateFacility_Removing, nameof(UpdateUserFacilityMappingsAsync));
            foreach (var facilityId in facilitiesToRemove)
            {
                var mappingToRemove = existingMappings.FirstOrDefault(x => x.Facility!.UnqGUID == facilityId);

                if (mappingToRemove != null)
                {
                    mappingToRemove.IsActive = false;
                    mappingToRemove.IsDeleted = true;
                    mappingToRemove.UpdatedBy = loggedInUserGuid;
                    mappingToRemove.UpdatedOn = DateTime.UtcNow;
                    _iUserFacilityMappingRepository.Update(mappingToRemove);
                }
            }
            LoggingHelper.LogInfo($"{ConstantHelper.Log_UpdateFacility_Success} UserRoleId={userRoleId}", nameof(UpdateUserFacilityMappingsAsync));
        }
        #endregion

        #region Validate Invite User Update Request
        private async Task<(bool IsValid, string? ErrorCode, string? Message, (WhiteLabelDetailResponse, UserInvitation, UserRole, Role, Data.DBModels.Organization)? Data)> ValidateInviteUserUpdateRequestAsync(InviteUserRequest request, long? whitelabelId, long? roleId)
        {
            var whiteLabelDetails = await _userEngine.GetWhiteLabelDetails();
            if (whiteLabelDetails == null)
            {
                return (false, ApiErrorCodes.InviteUserUpdate.WhiteLabelNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null);
            }

            var operationPermission = await GetUserOperationPermissions(whitelabelId, roleId);
            if (!operationPermission.Any(x => x.OperationName == UserOperationPermissions.EditUser.ToString()))
            {
                return (false, ApiErrorCodes.InviteUserUpdate.NotValidRequestFound, ConstantHelper.NotValidRequest, null);
            }

            var inviteUser = await _iUserInvitationRepository.FindOneAsync(x => x.UnqGUID == request.InviteUserGuid && !x.IsDeleted);
            if (inviteUser == null)
            {
                return (false, ApiErrorCodes.InviteUserUpdate.InviteUserNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.User), null);
            }

            var userRole = await _iUserRoleRepository.FindOneAsync(x => x.UserInviteId == inviteUser.Id && !x.IsDeleted);
            if (userRole == null)
            {
                return (false, ApiErrorCodes.InviteUserUpdate.UserRoleNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.UserRole), null);
            }

            var role = await _iRoleRepository.FindOneAsync(x => x.UnqGUID == request.Role && x.WhiteLabelId == whiteLabelDetails.Id && !x.IsDeleted);
            if (role == null)
            {
                return (false, ApiErrorCodes.InviteUserUpdate.RoleNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Role), null);
            }

            var organization = new Data.DBModels.Organization();
            if (role.RoleName == UserRoles.OfficeManager.GetDisplayName() || role.RoleName == UserRoles.HealthcareProvider.GetDisplayName())
            {
                organization = await _iOrganizationRepository.FindOneAsync(x => x.UnqGUID == request.OrganizationId && x.WhiteLabelId == whiteLabelDetails.Id && !x.IsDeleted);
                if (organization == null)
                {
                    return (false, ApiErrorCodes.InviteUserUpdate.OrganizationNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Organization), null);
                }
            }

            return (true, null, ConstantHelper.InviteUserUpdateValidationSuccess, (whiteLabelDetails, inviteUser, userRole, role, organization));
        }
        #endregion

        #region Update Invite User Entities
        private async Task UpdateInviteUserEntitiesAsync(InviteUserRequest request, UserInvitation inviteUser, UserRole userRole, Role role, Data.DBModels.Organization organization, WhiteLabelDetailResponse whiteLabel)
        {
            LoggingHelper.LogInfo($"{ConstantHelper.Log_UpdateInviteUser_UpdatingEntities} UserRoleId={userRole.Id}", nameof(UpdateInviteUserEntitiesAsync));

            var isOrganizationRequired = role.RoleName == UserRoles.OfficeManager.GetDisplayName() || role.RoleName == UserRoles.HealthcareProvider.GetDisplayName();
            // Update InviteUser
            inviteUser.FirstName = request.FirstName;
            inviteUser.LastName = request.LastName;
            inviteUser.Phone = request.Phone;
            inviteUser.OrganizationId = isOrganizationRequired ? organization.Id : null;
            inviteUser.IsActive = request.IsActive == null ? inviteUser.IsActive : (bool)request.IsActive;
            inviteUser.UpdatedBy = request.LoggedInUserGuid;
            if (!inviteUser.IsInvitationAccepted)
            {
                inviteUser.IsInvitationAccepted = request.IsActive == true;
            }
            inviteUser.RoleId = role.Id;
            inviteUser.UpdatedOn = DateTime.UtcNow;
            if (request.IsActive != null && inviteUser.OnboardingDate == null)
            {
                inviteUser.OnboardingDate = request.IsActive == true ? DateTime.UtcNow : null;
            }
            _iUserInvitationRepository.Update(inviteUser);

            // Update UserRole
            userRole.RoleId = role.Id;
            userRole.OrganizationId = isOrganizationRequired ? organization.Id : null;
            userRole.UpdatedBy = request.LoggedInUserGuid;
            userRole.UpdatedOn = DateTime.UtcNow;
            _iUserRoleRepository.Update(userRole);

            // Update or Create Provider
            await UpdateOrCreateProviderAsync(request, role, userRole, organization, whiteLabel);
        }
        #endregion

        #region Update Or Create Provider
        private async Task UpdateOrCreateProviderAsync(InviteUserRequest request, Role role, UserRole userRole, Data.DBModels.Organization organization, WhiteLabelDetailResponse whiteLabel)
        {
            if (role.RoleName != UserRoles.HealthcareProvider.GetDisplayName())
                return;

            LoggingHelper.LogInfo(ConstantHelper.Log_UpdateProvider_Updating, nameof(UpdateOrCreateProviderAsync));
            var provider = await _iProviderRepository.FindOneAsync(x => x.UserRole!.Id == userRole.Id && !x.IsDeleted);

            if (provider != null)
            {
                provider.FirstName = request.FirstName;
                provider.LastName = request.LastName;
                provider.Email = request.Email;
                provider.Phone = request.Phone;
                provider.Title = request.Title;
                provider.PhysicianNPI = request.PhysicianNPI;
                provider.ShippingAddress = request.Address;
                provider.Org = organization.OrgName;
                provider.UpdatedBy = request.LoggedInUserGuid;
                provider.UpdatedOn = DateTime.UtcNow;
                provider.PhysicanPTAN = request.PhysicianPTAN;

                _iProviderRepository.Update(provider);
            }
            else
            {
                LoggingHelper.LogInfo(ConstantHelper.Log_UpdateProvider_Creating, nameof(UpdateOrCreateProviderAsync));
                _iProviderRepository.Add(new Provider
                {
                    UnqGUID = Guid.NewGuid(),
                    UserRole = userRole,
                    PhysicianNPI = request.PhysicianNPI,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Email = request.Email,
                    Phone = request.Phone,
                    Title = request.Title,
                    Org = organization.OrgName,
                    ShippingAddress = request.Address,
                    WhiteLabelId = whiteLabel.Id,
                    CreatedBy = request.LoggedInUserGuid,
                    PhysicanPTAN = request.PhysicianPTAN
                });
            }
        }
        #endregion

        #region Validate Invite User Fetch
        private async Task<(bool IsValid, string? ErrorCode, string? Message, (UserInvitation, UserRole, Role?, Data.DBModels.Organization?) Data)> ValidateInviteUserFetchAsync(Guid id, long? whitelabelId, long? roleId)
        {
            try
            {
                LoggingHelper.LogInfo(ConstantHelper.InviteUserFetch_ValidationStart, nameof(ValidateInviteUserFetchAsync));

                var inviteUser = await _iUserInvitationRepository.FindOneAsync(x => x.UnqGUID == id && !x.IsDeleted);
                if (inviteUser == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.InviteUser.UserNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.User), nameof(ValidateInviteUserFetchAsync));
                    return (false, ApiErrorCodes.InviteUser.UserNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.User), default);
                }

                var operationPermission = await GetUserOperationPermissions(whitelabelId, roleId);
                if (!operationPermission.Any(x => x.OperationName == UserOperationPermissions.ViewUser.ToString()))
                {
                    return (false, ApiErrorCodes.InviteUser.UserNotFound, ConstantHelper.NotValidRequest, default);
                }

                if (whitelabelId != inviteUser.WhiteLabelId)
                {
                    return (false, ApiErrorCodes.InviteUser.UserNotFound, ConstantHelper.NotValidRequest, default);
                }

                var userRole = await _iUserRoleRepository.FindOneAsync(x => x.UserInviteId == inviteUser.Id && !x.IsDeleted);
                if (userRole == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.InviteUser.UserRoleNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.User), nameof(ValidateInviteUserFetchAsync));
                    return (false, ApiErrorCodes.InviteUser.UserRoleNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.UserRole), default);
                }

                var role = await _iRoleRepository.FindOneAsync(x => x.Id == userRole.RoleId && !x.IsDeleted);
                var organization = await _iOrganizationRepository.FindOneAsync(x => x.Id == userRole.OrganizationId && !x.IsDeleted);

                return (true, string.Empty, ConstantHelper.SuccessfullValidation, (inviteUser, userRole, role, organization));
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.InviteUserFetch_ValidationFailed, nameof(ValidateInviteUserFetchAsync), null, ex);
                return (false, ApiErrorCodes.UnhandledException, ConstantHelper.InviteUserFetch_ValidationFailed, default);
            }
        }

        #endregion

        #region Get Use rFacility Dropdowns
        private async Task<List<DropdownVM>> GetUserFacilityDropdownsAsync(long userRoleId)
        {
            try
            {
                var facilities = new List<DropdownVM>();
                var facilityMappings = await _iUserFacilityMappingRepository.FindAsync(x => x.UserRoleId == userRoleId && !x.IsDeleted);

                foreach (var mapping in facilityMappings)
                {
                    var facility = await _iFacilityRepository.FindOneAsync(x => x.Id == mapping.FacilityId && !x.IsDeleted);
                    if (facility != null)
                    {
                        facilities.Add(new DropdownVM
                        {
                            Name = facility.Name!,
                            UnqGUID = facility.UnqGUID
                        });
                    }
                }

                return facilities;
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Facility.FetchFailed, ConstantHelper.Facility_FetchFailed, nameof(GetUserFacilityDropdownsAsync), null, ex);
                throw;
            }
        }
        #endregion

        #region Build Invite User Detail Response
        private async Task<InviteUserDetailResponse> BuildInviteUserDetailResponseAsync(UserInvitation inviteUser, UserRole userRole, Role? role, Data.DBModels.Organization? organization)
        {
            var response = new InviteUserDetailResponse
            {
                FirstName = inviteUser.FirstName,
                LastName = inviteUser.LastName,
                Email = inviteUser.Email,
                Phone = inviteUser.Phone,
                IsActive = inviteUser.IsActive,
                OnBoardingDate = inviteUser.OnboardingDate,
                IsInvitationAccepted = inviteUser.IsInvitationAccepted
            };

            if (role != null)
            {
                response.Role = new DropdownVM
                {
                    Name = role.RoleName!,
                    UnqGUID = role.UnqGUID
                };
            }

            if (organization != null)
            {
                response.Organization = new DropdownVM
                {
                    Name = organization.OrgName!,
                    UnqGUID = organization.UnqGUID
                };
            }

            // Get facilities
            response.Facilities = await GetUserFacilityDropdownsAsync(userRole.Id);

            // Add provider details if role is HealthcareProvider
            if (role?.RoleName == UserRoles.HealthcareProvider.GetDisplayName())
            {
                var provider = await _iProviderRepository.FindOneAsync(x => x.UserRoleId == userRole.Id && !x.IsDeleted);
                if (provider != null)
                {
                    response.Title = provider.Title;
                    response.PhysicianNPI = provider.PhysicianNPI;
                    response.Address = provider.ShippingAddress;
                    response.PhysicianPTAN = provider.PhysicanPTAN;
                }
            }

            return response;
        }

        #endregion

        #region Soft Delete
        private static void SoftDelete(dynamic entity, Guid userId)
        {
            entity.IsDeleted = true;
            entity.IsActive = false;
            entity.UpdatedOn = DateTime.UtcNow;
            entity.UpdatedBy = userId;
        }
        #endregion

        #region Delete from Azure Entra
        private async Task DeactivateUserAndRemoveFromEntra(string email, Guid loggedInUserId)
        {
            try
            {
                var user = await _iUserRepository.FindOneAsync(x => x.Email == email && !x.IsDeleted);
                if (user == null) return;

                SoftDelete(user, loggedInUserId);
                _iUserRepository.Update(user);
                await _iUserRepository.SaveChangesAysnc();

                await _azureExternalEntraEngine.DeleteUserAzureEntra(user.EntraUserId!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.DeactivateUserAndRemoveFromEntra.DeactivationFailed, ConstantHelper.UserDeactivationFailed, nameof(DeactivateUserAndRemoveFromEntra), loggedInUserId, ex);
                throw;
            }
        }
        #endregion

        private async Task<List<OperationPermission>> GetUserOperationPermissions(long? whitelabelId, long? roleId)
        {
            return await _iOperationPermissionRepository.Find(x => x.WhiteLabelId == whitelabelId && x.RoleId == roleId && !x.IsDeleted).ToListAsync();
        }

        private async Task<APIResponse<GenericGridVM<UserInvitationListVM>>?> GetUserInvitationListValidateAsync(InviteUserDetails userContext)
        {
            // 1️⃣ WhiteLabel validation
            if (userContext == null || userContext.WhitelabelGuid == null)
            {
                LoggingHelper.LogError(ApiErrorCodes.UserInvitationList.WhiteLabelNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), nameof(GetUserInvitationList));

                return new APIResponse<GenericGridVM<UserInvitationListVM>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserInvitationList.WhiteLabelNotFound} - {string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel)}", null!);
            }

            // 2️⃣ Permission validation
            var permissionResult = await ValidateUserGridViewPermissionAsync(userContext.WhiteLabelId, userContext.RoleId);

            if (permissionResult != null && permissionResult.Status == APIStatus.Failure.ToString())
            {
                return permissionResult;
            }

            return new APIResponse<GenericGridVM<UserInvitationListVM>>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.SuccessfullValidation, null!);
        }

        private async Task<APIResponse<GenericGridVM<UserInvitationListVM>>?> ValidateUserGridViewPermissionAsync(long? whiteLabelId, long? roleId)
        {
            var permissions = await GetUserOperationPermissions(whiteLabelId, roleId);

            if (permissions == null || !permissions.Any(p => p.OperationName == UserOperationPermissions.UserGridView.ToString()))
            {
                LoggingHelper.LogError(ApiErrorCodes.UserInvitationList.InvalidRequest, ConstantHelper.InvalidRequest, nameof(GetUserInvitationList));

                return new APIResponse<GenericGridVM<UserInvitationListVM>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.UserInvitationList.InvalidRequest} - {ConstantHelper.InvalidRequest}", null!);
            }

            return new APIResponse<GenericGridVM<UserInvitationListVM>>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.SuccessfullValidation, null!);
        }

        #endregion
    }
}