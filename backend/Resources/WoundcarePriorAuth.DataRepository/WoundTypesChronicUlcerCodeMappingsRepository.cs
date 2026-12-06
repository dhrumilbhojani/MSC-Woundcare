using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class WoundTypesChronicUlcerCodeMappingsRepository : Repository<WoundTypesChronicUlcerCodeMappings>, IWoundTypesChronicUlcerCodeMappingsRepository
    {
        public WoundTypesChronicUlcerCodeMappingsRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}