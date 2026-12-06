using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class BodyRegionRepository : Repository<BodyRegion>, IBodyRegionRepository
    {
        public BodyRegionRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}