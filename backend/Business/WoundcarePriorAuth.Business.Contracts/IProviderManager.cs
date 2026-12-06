using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Facility;
using WoundcarePriorAuth.Data.ViewModels.Provider;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IProviderManager
    {
        Task<APIResponse<List<ProviderListByWhitelabelId>>> GetProviderListByWhitelabelId(Guid whitelabelId, string email, string roleName);
    }
}
