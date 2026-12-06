using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class CountryRepository : Repository<Country>, ICountryRepository
    {
        public CountryRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}