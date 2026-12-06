using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class WoundTypesICDCodeMappingsRepository : Repository<WoundTypesICDCodeMappings>, IWoundTypesICDCodeMappingsRepository
    {
        public WoundTypesICDCodeMappingsRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}