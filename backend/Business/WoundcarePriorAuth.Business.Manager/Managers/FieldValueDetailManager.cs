using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.BodyRegion;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class FieldValueDetailManager : IFieldValueDetailManager
    {
        private readonly IFieldValueDetailsRepository _iFieldValueDetailsRepository;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;
        private readonly IWoundtypeRepository _iWoundtypeRepository;

        public FieldValueDetailManager(IFieldValueDetailsRepository iFieldValueDetailsRepository, IWhiteLabelRepository iWhiteLabelRepository, IWoundtypeRepository iWoundtypeRepository)
        {
            _iFieldValueDetailsRepository = iFieldValueDetailsRepository;
            _iWhiteLabelRepository = iWhiteLabelRepository;
            _iWoundtypeRepository = iWoundtypeRepository;
        }

        public async Task<APIResponse<List<FieldValueDetailVM>>> GetFieldValueList(Guid whiteLabelId, Guid? woundTypeId, string fieldName)
        {
            try
            {
                if (whiteLabelId == Guid.Empty || string.IsNullOrWhiteSpace(fieldName))
                {
                    LoggingHelper.LogError(ApiErrorCodes.FieldValue.InvalidRequest, ConstantHelper.InvalidRequest, nameof(GetFieldValueList));

                    return new APIResponse<List<FieldValueDetailVM>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.FieldValue.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                var whitelabelList = await _iWhiteLabelRepository.FindOneAsync(a => a.UnqGUID == whiteLabelId && a.IsActive && !a.IsDeleted);
                if (whitelabelList == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.FieldValue.WhiteLabelNotFound, ConstantHelper.DataNotFound, nameof(GetFieldValueList));
                    return new APIResponse<List<FieldValueDetailVM>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.FieldValue.WhiteLabelNotFound} - " +
                string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }

                WoundTypes? woundTypeObj = null;
                if (woundTypeId != null)
                {
                    woundTypeObj = await _iWoundtypeRepository.FindOneAsync(a => a.UnqGUID == woundTypeId && a.IsActive && !a.IsDeleted);
                    if (woundTypeObj == null)
                    {
                        LoggingHelper.LogError(ApiErrorCodes.FieldValue.WoundTypeNotFound, ConstantHelper.DataNotFound, nameof(GetFieldValueList));

                        return new APIResponse<List<FieldValueDetailVM>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.FieldValue.WoundTypeNotFound} - " +
                    string.Format(ConstantHelper.DataNotFound, ConstantHelper.WoundType), null!);
                    }
                }

                var fieldValueList = await _iFieldValueDetailsRepository.All().Where(x => x.WhiteLabelId == whitelabelList.Id && x.IsActive && !x.IsDeleted
                    && (woundTypeId == null || x.WoundType.UnqGUID == woundTypeId) && x.FieldName == fieldName).OrderBy(x => x.ValueDesc).Include(a => a.WoundType).ToListAsync();

                if (fieldValueList == null || !fieldValueList.Any())
                {
                    LoggingHelper.LogError(ApiErrorCodes.FieldValue.FieldValueNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.FieldValue), nameof(GetFieldValueList));

                    return new APIResponse<List<FieldValueDetailVM>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.FieldValue.FieldValueNotFound} - " +
                        string.Format(ConstantHelper.DataNotFound, ConstantHelper.FieldValue),
                        null!
                    );
                }

                List<FieldValueDetailVM> obj = fieldValueList.Select(c => new FieldValueDetailVM
                {
                    Id = c.Id,
                    FieldName = c.FieldName,
                    ValueDesc = c.ValueDesc,
                    UnqGUID = c.UnqGUID,
                    WoundTypeId = c.WoundTypeId
                }).ToList();

                return new APIResponse<List<FieldValueDetailVM>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.FieldValue.FetchFailed, ConstantHelper.FieldValue_FetchFailed, nameof(GetFieldValueList), ex: ex);

                return new APIResponse<List<FieldValueDetailVM>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.FieldValue.FetchFailed} - {ConstantHelper.FieldValue_FetchFailed}",
                    null!
                );
            }
        }
    }
}