using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.BodyRegion;
using WoundcarePriorAuth.Data.ViewModels.Provider;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class BodyRegionManager : IBodyRegionManager
    {
        private readonly IBodyRegionRepository _iBodyRegionRepository;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;

        public BodyRegionManager(IBodyRegionRepository iBodyRegionRepository, IWhiteLabelRepository iWhiteLabelRepository)
        {
            _iBodyRegionRepository = iBodyRegionRepository;
            _iWhiteLabelRepository = iWhiteLabelRepository;
        }

        public async Task<APIResponse<List<BodyRegionList>>> GetBodyRegionListByWhitelabelId(Guid whiteLabelId)
        {
            try
            {
                var whitelabelList = await _iWhiteLabelRepository.FindOneAsync(a => a.UnqGUID == whiteLabelId && a.IsActive && !a.IsDeleted);
                if (whitelabelList == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.BodyRegion.InvalidRequest, ConstantHelper.NotValidRequest,
                    nameof(GetBodyRegionListByWhitelabelId));
                    return new APIResponse<List<BodyRegionList>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.BodyRegion.InvalidRequest} - {ConstantHelper.NotValidRequest}", null!);
                }

                var bodyRegionList = await _iBodyRegionRepository.All().Where(x => x.WhiteLabelId == whitelabelList.Id && x.IsActive && !x.IsDeleted).OrderBy(x => x.Region).ToListAsync();
                List<BodyRegionList> obj = bodyRegionList.Select(c => new BodyRegionList
                {
                    Id = c.Id,
                    Region = c.Region,
                    RegionGroup = c.RegionGroup,
                    UnqGUID = c.UnqGUID,
                }).ToList();

                return new APIResponse<List<BodyRegionList>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, $"{ApiErrorCodes.BodyRegion.FetchFailed} - {ConstantHelper.UnhandledError}", nameof(GetBodyRegionListByWhitelabelId), ex: ex);

                return new APIResponse<List<BodyRegionList>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.BodyRegion.FetchFailed} - {ConstantHelper.UnhandledError}",
                    null!
                );
            }
        }
    }
}