using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class MenuRepository : Repository<Menu>, IMenuRepository
    {
        public MenuRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}