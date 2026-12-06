using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Facility;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IFacilityManager
    {
        Task<APIResponse<List<FacilityListByOrganisation>>> GetFacilityListByOrganisationId(Guid orgId);
        Task<APIResponse<List<FacilityListByOrganisation>>> GetFacilityListByHealthcareProviderId(Guid providerID);
    }
}
