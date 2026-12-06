using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class FieldValueDetailsRepository : Repository<FieldValueDetail>, IFieldValueDetailsRepository
    {
        public FieldValueDetailsRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}