using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class RoleAccessRightRepository : Repository<RoleAccessRight>, IRoleAccessRightRepository
    {
        public RoleAccessRightRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}