using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class ChronicUlcerCodeRepository : Repository<ChronicUlcerCodes>, IChronicUlcerCodeRepository
    {
        public ChronicUlcerCodeRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}