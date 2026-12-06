using System.Threading.Tasks;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Provider;

namespace WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces
{
    public interface IProviderRepository : IRepository<Provider>
    {
        Task<List<ProviderListByWhitelabelId>> GetProvidersByRoleAsync(string roleName, string email, long whiteLabelId);
    }
}