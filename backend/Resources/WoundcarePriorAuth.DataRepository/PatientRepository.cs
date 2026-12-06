using Microsoft.Data.SqlClient;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class PatientRepository : Repository<Patient>, IPatientRepository
    {
        public PatientRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}