using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Primitives;
using System.Security.Claims;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Business.Engine
{
    public class UserEngine
    {
        private readonly IHttpContextAccessor _iHttpContextAccessor;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;
        private readonly IUserInvitationRepository _iUserInvitationRepository;
        private readonly IRoleRepository _iRoleRepository;

        public UserEngine(IHttpContextAccessor iHttpContextAccessor, IWhiteLabelRepository iWhiteLabelRepository, IUserInvitationRepository iUserInvitationRepository, IRoleRepository iRoleRepository)
        {
            _iHttpContextAccessor = iHttpContextAccessor;
            _iWhiteLabelRepository = iWhiteLabelRepository;
            _iUserInvitationRepository = iUserInvitationRepository;
            _iRoleRepository = iRoleRepository;
        }

        /// <summary>
        /// Reads the "X-WhiteLabel" header, validates it, and returns the GUID.
        /// Throws exceptions if invalid/missing.
        /// </summary>
        public Guid GetWhiteLabel()
        {
            var context = _iHttpContextAccessor.HttpContext;
            if (context == null)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.MissingHttpContext, nameof(GetWhiteLabel));
                throw new Exception("No HttpContext available");
            }

            // Try to get header "X-WhiteLabel" (recommended header name)
            if (!context.Request.Headers.TryGetValue("X-WhiteLabel", out StringValues whitelabel))
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.WhiteLabelHeaderMissing,nameof(GetWhiteLabel));
                throw new Exception("Whitelabel header missing");
            }

            if (!Guid.TryParse(whitelabel.ToString(), out Guid whiteLabelId))
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.WhiteLabelHeaderInvalid, nameof(GetWhiteLabel));
                throw new Exception("Invalid Whitelabel GUID format");
            }

            return whiteLabelId;
        }

        /// <summary>
        /// Returns the WhiteLabel details from the request header.
        /// Combines header reading and database fetch in one method.
        /// </summary>
        public async Task<WhiteLabelDetailResponse> GetWhiteLabelDetails()
        {

            Guid whiteLabelId;
            try
            {
                whiteLabelId = GetWhiteLabel();
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ex.Message, nameof(GetWhiteLabelDetails));
                return new WhiteLabelDetailResponse
                {
                    Status = APIStatus.Failure.ToString(),
                    ErrorMessage = ex.Message
                };
            }

            var whiteLabelData = await _iWhiteLabelRepository
                .Find(x => x.UnqGUID == whiteLabelId)
                .Select(x => new WhiteLabelDetailResponse
                {
                    UnqGUID = x.UnqGUID,
                    Id = x.Id,
                    Domain = x.Domain,
                    MainDomain = x.MainDomain,
                    TopLevelDomain = x.TopLevelDomain,
                    ReplyTo = x.ReplyTo,
                    FaviconIconUrl = x.FaviconIconUrl,
                    IsActive = x.IsActive,
                    Name = x.Name,
                    IsDeleted = x.IsDeleted,
                    LogoUrl = x.LogoUrl,
                    SenderEmail = x.SenderEmail,
                    CCEmailAddress = x.CCEmailAddress,
                    BCCEmailAddress = x.BCCEmailAddress
                })
                .FirstOrDefaultAsync();

            if (whiteLabelData == null)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.Log_GetWhiteLabelDetails_NotFound, nameof(GetWhiteLabelDetails));
                return new WhiteLabelDetailResponse
                {
                    Status = APIStatus.Failure.ToString(),
                    ErrorMessage = ConstantHelper.DataNotFound
                };
            }

            return whiteLabelData;
        }

        public async Task<InviteUserDetails> GetRoleAndUserInviteGuid(string? email = "")
        {
            var context = _iHttpContextAccessor.HttpContext;
            context.Request.Headers.TryGetValue("X-WhiteLabel", out StringValues whitelabel);

            Guid.TryParse(whitelabel.ToString(), out Guid whiteLabelId);
            InviteUserDetails inviteUserDetails = new InviteUserDetails();
            var whiteLableDetails = await _iWhiteLabelRepository.FindOneAsync(x => x.UnqGUID == whiteLabelId && x.IsActive && !x.IsDeleted);
            if (string.IsNullOrEmpty(email))
            {
                email = GetUserEmailFromClaims(context.User);
            }
            if (whiteLableDetails == null)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.WhiteLabelNotFound,nameof(GetRoleAndUserInviteGuid));
                return inviteUserDetails;
            }

            inviteUserDetails.WhiteLabelId = whiteLableDetails.Id;
            inviteUserDetails.WhitelabelName = whiteLableDetails.Name;
            inviteUserDetails.SenderEmail = whiteLableDetails.SenderEmail;
            inviteUserDetails.WhitelabelLogoUrl = whiteLableDetails.LogoUrl;
            inviteUserDetails.WhitelabelGuid = whiteLableDetails.UnqGUID;
            var userInvitation = await _iUserInvitationRepository.FindOneAsync(x => x.Email == email && x.WhiteLabelId == whiteLableDetails.Id && !x.IsDeleted && x.IsActive == true);

            if (userInvitation == null)
            {
                LoggingHelper.LogInfo(ConstantHelper.Log_GetRoleInvite_NotFound, nameof(GetRoleAndUserInviteGuid));
                return inviteUserDetails;
            }
            inviteUserDetails.LoggedInUserEmail = userInvitation.Email;
            inviteUserDetails.UserInviteGuid = userInvitation.UnqGUID;
            inviteUserDetails.InviteUserFirstName = userInvitation.FirstName;
            inviteUserDetails.InviteUserLastName = userInvitation.LastName;
            var role = await _iRoleRepository.FindOneAsync(x => x.Id == userInvitation.RoleId && !x.IsDeleted && x.IsActive == true);
            if (role == null)
            {
                LoggingHelper.LogInfo(ConstantHelper.Log_GetRoleInvite_NotFound, nameof(GetRoleAndUserInviteGuid));
                return inviteUserDetails;
            }
            inviteUserDetails.RoleId = role.Id;
            inviteUserDetails.RoleName = role.RoleName;
            return inviteUserDetails;
        }        

        private string? GetUserEmailFromClaims(ClaimsPrincipal user)
        {
            string[] possibleEmailClaims = {"preferred_username", ClaimTypes.Email, "email","emails"};

            return user.Claims
                .FirstOrDefault(c => possibleEmailClaims.Contains(c.Type))
                ?.Value;
        }
    }
}