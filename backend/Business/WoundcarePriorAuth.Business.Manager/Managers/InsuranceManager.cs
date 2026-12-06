using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.Insurance;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class InsuranceManager : IInsuranceManager
    {
        private readonly IInsuranceRepository _iInsuranceRepository;
        private readonly WhiteLabelEngine _whiteLabelEngine;

        public InsuranceManager(IInsuranceRepository iInsuranceRepository, WhiteLabelEngine whiteLabelEngine)
        {
            _iInsuranceRepository = iInsuranceRepository;
            _whiteLabelEngine = whiteLabelEngine;
        }

        public async Task<APIResponse<List<InsuranceListByWhitelabel>>> GetInsuranceListByWhitelabelId(Guid whiteLabelId)
        {
            try
            {
                if (whiteLabelId == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.Insurance.InvalidRequest, ConstantHelper.InvalidRequest, nameof(GetInsuranceListByWhitelabelId));

                    return new APIResponse<List<InsuranceListByWhitelabel>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.Insurance.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                long vWhitelabelId = await _whiteLabelEngine.GetWhiteLabelIdByGuid(whiteLabelId);
                if (vWhitelabelId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.Insurance.WhiteLabelNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), nameof(GetInsuranceListByWhitelabelId));

                    return new APIResponse<List<InsuranceListByWhitelabel>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.Insurance.WhiteLabelNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }

                var insuranceList = await _iInsuranceRepository.All().Where(x => x.WhiteLabelId == vWhitelabelId && x.IsActive == true && x.IsDeleted != true).ToListAsync();

                List<InsuranceListByWhitelabel> obj = insuranceList.Select(c => new InsuranceListByWhitelabel
                {
                    Id = c.Id,
                    Name = c.Name,
                    PhoneNo = c.PhoneNo,
                    UnqGUID = c.UnqGUID,
                }
                ).ToList();

                if (insuranceList == null || !insuranceList.Any())
                {
                    LoggingHelper.LogError(ApiErrorCodes.Insurance.InsuranceNotFound, $"{ApiErrorCodes.Insurance.InsuranceNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Insurance), nameof(GetInsuranceListByWhitelabelId));

                    return new APIResponse<List<InsuranceListByWhitelabel>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.Insurance.InsuranceNotFound} - " +
                        string.Format(ConstantHelper.DataNotFound, ConstantHelper.Insurance),
                        null!
                    );
                }

                return new APIResponse<List<InsuranceListByWhitelabel>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Insurance.FetchFailed, ConstantHelper.Insurance_FetchFailed, nameof(GetInsuranceListByWhitelabelId), ex: ex);

                return new APIResponse<List<InsuranceListByWhitelabel>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.Insurance.FetchFailed} - {ConstantHelper.Insurance_FetchFailed}",
                    null!
                );
            }
        }
    }
}