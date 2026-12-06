using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Facility;
using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces
{
    public interface IFacilityRepository : IRepository<Facility>
    {
        Task<List<FacilityListByOrganisation>> FacilityListByProviderId(Guid providerUserId, Guid? inviteUserGuid, string roleName);
    }
}