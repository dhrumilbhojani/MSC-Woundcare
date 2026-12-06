using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.Woundtype;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class WoundtypeManager : IWoundtypeManager
    {
        private readonly IWoundtypeRepository _iWoundtypeRepository;
        private readonly IWoundTypesICDCodeMappingsRepository _iWoundtypesICDCodeMappingsRepository;
        private readonly IWoundTypesChronicUlcerCodeMappingsRepository _iWoundTypesChronicUlcerCodeMappingsRepository;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;
        private readonly WhiteLabelEngine _whiteLabelEngine;

        public WoundtypeManager(IWoundtypeRepository iWoundtypeRepository, IWoundTypesICDCodeMappingsRepository iWoundTypesICDCodeMappingsRepository, IWoundTypesChronicUlcerCodeMappingsRepository iWoundTypesChronicUlcerCodeMappingsRepository, IWhiteLabelRepository iWhiteLabelRepository, WhiteLabelEngine whiteLabelEngine)
        {
            _iWoundtypeRepository = iWoundtypeRepository;
            _iWoundtypesICDCodeMappingsRepository = iWoundTypesICDCodeMappingsRepository;
            _iWoundTypesChronicUlcerCodeMappingsRepository = iWoundTypesChronicUlcerCodeMappingsRepository;
            _iWhiteLabelRepository = iWhiteLabelRepository;
            _whiteLabelEngine = whiteLabelEngine;
        }

        public async Task<APIResponse<List<WoundtypeListByWhitelabel>>> GetWoundtypeListByWhitelabelId(Guid whiteLabelId)
        {
            try
            {
                long whitelabelId = await _whiteLabelEngine.GetWhiteLabelIdByGuid(whiteLabelId);
                if (whitelabelId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.Woundtype.WhitelabelNotFound, ConstantHelper.DataNotFound, nameof(GetWoundtypeListByWhitelabelId));
                    return new APIResponse<List<WoundtypeListByWhitelabel>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.Woundtype.WhitelabelNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }

                var woundtypeList = await _iWoundtypeRepository.All().Where(x => x.WhiteLabelId == whitelabelId && x.IsActive == true && x.IsDeleted != true).ToListAsync();

                List<WoundtypeListByWhitelabel> obj = woundtypeList.Select(c => new WoundtypeListByWhitelabel
                {
                    Id = c.Id,
                    Name = c.Name,
                    UnqGUID = c.UnqGUID,
                }
                ).ToList();

                return new APIResponse<List<WoundtypeListByWhitelabel>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Woundtype.FetchFailed, ConstantHelper.Woundtype_FetchFailed, nameof(GetWoundtypeListByWhitelabelId), ex: ex);

                return new APIResponse<List<WoundtypeListByWhitelabel>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.Woundtype.FetchFailed} - {ConstantHelper.Woundtype_FetchFailed}",
                    null!
                );
            }
        }

        public async Task<APIResponse<List<ICDCodeListByWoundtype>>> GetICDCodeListByWoundtype(Guid whiteLabelId, Guid woundTypeId)
        {
            try
            {
                long whitelabelId = await _whiteLabelEngine.GetWhiteLabelIdByGuid(whiteLabelId);
                if (whitelabelId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ICDCodeListByWoundtype.WhitelabelNotFound, ConstantHelper.DataNotFound, nameof(GetICDCodeListByWoundtype));
                    return new APIResponse<List<ICDCodeListByWoundtype>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.ICDCodeListByWoundtype.WhitelabelNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }

                long woundtypeId = await GetWoundtypeId(woundTypeId);
                if (woundtypeId == 0)
                {
                    return new APIResponse<List<ICDCodeListByWoundtype>>(HttpStatusCode.NotFound, APIStatus.Warning, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.WoundType), null!);
                }

                var icdCodeList = await _iWoundtypesICDCodeMappingsRepository.All().Where(x => x.WhiteLabelId == whitelabelId && x.WoundTypeId == woundtypeId && x.IsActive == true && x.IsDeleted != true).Include(a => a.ICDCode).ToListAsync();

                List<ICDCodeListByWoundtype> obj = icdCodeList.Select(c => new ICDCodeListByWoundtype
                {
                    Id = c.Id,
                    Name = c.ICDCode?.Name,
                    Label = c.ICDCode?.Label,
                    UnqGUID = c.UnqGUID
                }).ToList();

                return new APIResponse<List<ICDCodeListByWoundtype>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {

                LoggingHelper.LogError(ApiErrorCodes.ICDCodeListByWoundtype.FetchFailed, ConstantHelper.ICDCode_FetchFailed, nameof(GetICDCodeListByWoundtype), ex: ex);

                return new APIResponse<List<ICDCodeListByWoundtype>>(
                 HttpStatusCode.InternalServerError,
                 APIStatus.Failure,
                 null!,
                 $"{ApiErrorCodes.ICDCodeListByWoundtype.FetchFailed} - {ConstantHelper.ICDCode_FetchFailed}",
                 null!
                );
            }
        }

        public async Task<APIResponse<List<ChronicUlcerCodeListByWoundtype>>> GetChronicUlcerCodeListByWoundtype(Guid whiteLabelId, Guid woundTypeId)
        {
            try
            {
                long whitelabelId = await _whiteLabelEngine.GetWhiteLabelIdByGuid(whiteLabelId);
                if (whitelabelId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ChronicUlcerCodeListByWoundtype.WhitelabelNotFound, $"{ApiErrorCodes.ChronicUlcerCodeListByWoundtype.WhitelabelNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), nameof(GetChronicUlcerCodeListByWoundtype));
                    return new APIResponse<List<ChronicUlcerCodeListByWoundtype>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.ChronicUlcerCodeListByWoundtype.WhitelabelNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }

                long woundtypeId =  await GetWoundtypeId(woundTypeId);
                if (woundtypeId == 0)
                {
                    return new APIResponse<List<ChronicUlcerCodeListByWoundtype>>(HttpStatusCode.NotFound, APIStatus.Warning, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.WoundType), null!);
                }

                var chronicUlcerCodeList = await _iWoundTypesChronicUlcerCodeMappingsRepository.All().Where(x => x.WhiteLabelId == whitelabelId && x.WoundTypeId == woundtypeId && x.IsActive == true && x.IsDeleted != true).Include(a => a.ChronicUlcerCode).ToListAsync();

                List<ChronicUlcerCodeListByWoundtype> obj = chronicUlcerCodeList.Select(c => new ChronicUlcerCodeListByWoundtype
                {
                    Id = c.Id,
                    Name = c.ChronicUlcerCode?.Name,
                    Label = c.ChronicUlcerCode?.Label,
                    UnqGUID = c.UnqGUID
                }).ToList();

                return new APIResponse<List<ChronicUlcerCodeListByWoundtype>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.ChronicUlcerCodeListByWoundtype.FetchFailed, ConstantHelper.ChronicUlcer_FetchFailed, nameof(GetChronicUlcerCodeListByWoundtype), ex: ex);

                return new APIResponse<List<ChronicUlcerCodeListByWoundtype>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.ChronicUlcerCodeListByWoundtype.FetchFailed} - {ConstantHelper.ChronicUlcer_FetchFailed}",
                    null!
                );
            }
        }        

        #region Get Woundtype by guid
        private async Task<long> GetWoundtypeId(Guid woundTypeId)
        {
            var woundTypeObj = await _iWoundtypeRepository.FindOneAsync(x => x.UnqGUID == woundTypeId && x.IsActive && !x.IsDeleted);
            return woundTypeObj?.Id ?? 0;
        }
        #endregion
    }
}