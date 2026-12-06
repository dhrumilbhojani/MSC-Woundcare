using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System.Net;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.Facility;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class FacilityManager : IFacilityManager
    {
        private readonly IFacilityRepository _iFacilityRepository;
        private readonly IUserFacilityMappingRepository _iUserFacilityMappingRepository;
        private readonly IUserRoleRepository _iUserRoleRepository;
        private readonly IOrganizationRepository _iOrganizationRepository;
        private readonly IUserRepository _iUserRepository;
        private readonly IProviderRepository _iProviderRepository;
        private readonly UserEngine _iUserEngine;

        public FacilityManager(IFacilityRepository iFacilityRepository, IUserFacilityMappingRepository iUserFacilityMappingRepository, IUserRoleRepository iUserRoleRepository,
                IOrganizationRepository iOrganizationRepository, IUserRepository iUserRepository, IProviderRepository iProviderRepository, UserEngine iUserEngine)
        {
            _iFacilityRepository = iFacilityRepository;
            _iUserFacilityMappingRepository = iUserFacilityMappingRepository;
            _iUserRoleRepository = iUserRoleRepository;
            _iOrganizationRepository = iOrganizationRepository;
            _iUserRepository = iUserRepository;
            _iProviderRepository = iProviderRepository;
            _iUserEngine = iUserEngine;
        }

        public async Task<APIResponse<List<FacilityListByOrganisation>>> GetFacilityListByOrganisationId(Guid orgID)
        {
            try
            {
                if (orgID == Guid.Empty)
                {
                    LoggingHelper.LogError(
                        ApiErrorCodes.FacilityByOrganization.InvalidRequest,
                        ConstantHelper.InvalidRequest,
                        nameof(GetFacilityListByOrganisationId)
                    );

                    return new APIResponse<List<FacilityListByOrganisation>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.FacilityByOrganization.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                var organization = await _iOrganizationRepository.FindOneAsync(a => a.UnqGUID == orgID && a.IsActive && !a.IsDeleted);
                if (organization == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.FacilityByOrganization.OrganizationNotFound, $"{ApiErrorCodes.FacilityByOrganization.OrganizationNotFound} - " +
                    string.Format(ConstantHelper.DataNotFound, ConstantHelper.Organization), nameof(GetFacilityListByOrganisationId));

                    return new APIResponse<List<FacilityListByOrganisation>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.FacilityByOrganization.OrganizationNotFound} - " +
                    string.Format(ConstantHelper.DataNotFound, ConstantHelper.Organization), null!);
                }

                var facilityList = await _iFacilityRepository.All().Where(x => x.OrganizationId == organization.Id && x.IsActive && !x.IsDeleted).ToListAsync();
                if (facilityList == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.FacilityByOrganization.FacilityNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility), nameof(GetFacilityListByOrganisationId));

                    return new APIResponse<List<FacilityListByOrganisation>>(HttpStatusCode.OK, APIStatus.Failure, null!, $"{ApiErrorCodes.FacilityByOrganization.FacilityNotFound} - " +
                    string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility), null!);
                }

                List<FacilityListByOrganisation> obj = facilityList.Select(c => new FacilityListByOrganisation
                {
                    Id = c.Id,
                    Name = c.Name,
                    UnqGUID = c.UnqGUID,
                }
                ).ToList();

                return new APIResponse<List<FacilityListByOrganisation>>(HttpStatusCode.OK, APIStatus.Success, obj, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.FacilityByOrganization.FetchFailed, ConstantHelper.Facility_FetchFailed, nameof(GetFacilityListByOrganisationId), ex: ex);

                return new APIResponse<List<FacilityListByOrganisation>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.FacilityByOrganization.FetchFailed} - {ConstantHelper.Facility_FetchFailed}",
                    null!
                );
            }
        }

        public async Task<APIResponse<List<FacilityListByOrganisation>>> GetFacilityListByHealthcareProviderId(Guid providerID)
        {
            try
            {
                if (providerID == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.FacilityByHealthcareProvider.InvalidRequest, ConstantHelper.InvalidRequest, nameof(GetFacilityListByHealthcareProviderId));

                    return new APIResponse<List<FacilityListByOrganisation>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.FacilityByHealthcareProvider.InvalidRequest} - {ConstantHelper.InvalidRequest}",
                        null!
                    );
                }

                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid();
                var provider = await _iProviderRepository.FindOneAsync(x => x.UnqGUID == providerID && x.IsActive && !x.IsDeleted);
                if (provider == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.FacilityByHealthcareProvider.UserInviteNotFound, $"{ApiErrorCodes.FacilityByHealthcareProvider.UserInviteNotFound} - " +
                string.Format(ConstantHelper.DataNotFound, ConstantHelper.UserRole), nameof(GetFacilityListByHealthcareProviderId));
                    return new APIResponse<List<FacilityListByOrganisation>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.FacilityByHealthcareProvider.UserInviteNotFound} - " +
                string.Format(ConstantHelper.DataNotFound, ConstantHelper.UserRole), null!);
                }

                if (userInviteDetail == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.FacilityByHealthcareProvider.ProviderNotFound, ConstantHelper.DataNotFound, nameof(GetFacilityListByHealthcareProviderId));
                    return new APIResponse<List<FacilityListByOrganisation>>(HttpStatusCode.NotFound, APIStatus.Warning, null, $"{ApiErrorCodes.FacilityByHealthcareProvider.ProviderNotFound} - " +
                string.Format(ConstantHelper.DataNotFound, ConstantHelper.Provider), null!);
                }

                var facilityList = await _iFacilityRepository.FacilityListByProviderId(providerID, userInviteDetail.UserInviteGuid, userInviteDetail.RoleName!);

                if (facilityList == null || !facilityList.Any())
                {
                    LoggingHelper.LogError(ApiErrorCodes.FacilityByHealthcareProvider.FacilityNotFound, $"{ApiErrorCodes.FacilityByHealthcareProvider.FacilityNotFound} - " + string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility), nameof(GetFacilityListByHealthcareProviderId));

                    return new APIResponse<List<FacilityListByOrganisation>>(
                        HttpStatusCode.OK,
                        APIStatus.Failure,
                        null!,
                        $"{ApiErrorCodes.FacilityByHealthcareProvider.FacilityNotFound} - " +
                        string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility),
                        null!
                    );
                }

                return new APIResponse<List<FacilityListByOrganisation>>(HttpStatusCode.OK, APIStatus.Success, facilityList, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.FacilityByHealthcareProvider.FetchFailed, ConstantHelper.Facility_FetchFailed, nameof(GetFacilityListByHealthcareProviderId), ex: ex);

                return new APIResponse<List<FacilityListByOrganisation>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    $"{ApiErrorCodes.FacilityByHealthcareProvider.FetchFailed} - {ConstantHelper.Facility_FetchFailed}",
                    null!
                );
            }
        }
    }
}