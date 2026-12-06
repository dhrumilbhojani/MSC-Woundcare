using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.Provider;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class ProviderManager : IProviderManager
    {
        private readonly IUserRoleRepository _iUserRoleRepository;
        private readonly IUserRepository _iUserRepository;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;
        private readonly IProviderRepository _iProviderRepository;

        public ProviderManager(IUserRoleRepository iUserRoleRepository, IUserRepository iUserRepository, IWhiteLabelRepository iWhiteLabelRepository, IProviderRepository iProviderRepository)
        {
            _iUserRoleRepository = iUserRoleRepository;
            _iUserRepository = iUserRepository;
            _iWhiteLabelRepository = iWhiteLabelRepository;
            _iProviderRepository = iProviderRepository;
        }

        public async Task<APIResponse<List<ProviderListByWhitelabelId>>> GetProviderListByWhitelabelId(Guid whitelabelId, string email, string roleName)
        {
            try
            {
                if (whitelabelId == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProviderByWhitelabel.InvalidRequest, ConstantHelper.InvalidRequest, nameof(GetProviderListByWhitelabelId));

                    return new APIResponse<List<ProviderListByWhitelabelId>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.ProviderByWhitelabel.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                var whitelabelList = await _iWhiteLabelRepository.FindOneAsync(a => a.UnqGUID == whitelabelId && a.IsActive && !a.IsDeleted);
                if (whitelabelList == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ProviderByWhitelabel.WhitelabelNotFound, ConstantHelper.DataNotFound, nameof(GetProviderListByWhitelabelId));
                    return new APIResponse<List<ProviderListByWhitelabelId>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.ProviderByWhitelabel.WhitelabelNotFound} - " +
                string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }

                var providerlist = await _iProviderRepository.GetProvidersByRoleAsync(roleName, email, whitelabelList.Id);

                return new APIResponse<List<ProviderListByWhitelabelId>>(HttpStatusCode.OK, APIStatus.Success, providerlist, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.ProviderByWhitelabel.FetchFailed, ConstantHelper.Provider_FetchFailed,
                    nameof(GetProviderListByWhitelabelId), ex: ex);

                return new APIResponse<List<ProviderListByWhitelabelId>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.ProviderByWhitelabel.FetchFailed} - {ConstantHelper.Provider_FetchFailed}",
                    null!
                );
            }
        }
    }
}