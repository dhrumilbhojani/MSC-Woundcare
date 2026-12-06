using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces
{
    public interface IProductRepository : IRepository<Product>
    {
        Task<List<ProductListByProvider>> ProductListByProviderId(Guid providerUserId);
    }
}