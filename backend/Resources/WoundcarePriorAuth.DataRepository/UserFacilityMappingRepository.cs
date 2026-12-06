using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class UserFacilityMappingRepository : Repository<UserFacilityMapping>, IUserFacilityMappingRepository
    {
        public UserFacilityMappingRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}