using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class ICD10CodeRepository : Repository<ICD10Codes>, IICD10CodeRepository
    {
        public ICD10CodeRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}