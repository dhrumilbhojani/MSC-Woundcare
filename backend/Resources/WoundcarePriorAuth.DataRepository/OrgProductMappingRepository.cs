using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class OrgProductMappingRepository : Repository<OrgProductMapping>, IOrgProductMappingRepository
    {
        public OrgProductMappingRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}