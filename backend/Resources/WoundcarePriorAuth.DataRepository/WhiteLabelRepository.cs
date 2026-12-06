using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class WhiteLabelRepository : Repository<WhiteLabel>, IWhiteLabelRepository
    {
        public WhiteLabelRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}