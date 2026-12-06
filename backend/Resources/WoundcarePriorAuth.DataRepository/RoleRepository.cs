using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class RoleRepository : Repository<Role>, IRoleRepository
    {
        public RoleRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}