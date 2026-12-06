using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class WoundtypeRepository : Repository<WoundTypes>, IWoundtypeRepository
    {
        public WoundtypeRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}