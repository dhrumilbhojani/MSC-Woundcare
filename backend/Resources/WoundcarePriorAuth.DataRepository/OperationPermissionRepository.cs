using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class OperationPermissionRepository : Repository<OperationPermission>, IOperationPermissionRepository
    {
        public OperationPermissionRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}