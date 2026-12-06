using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Facility;
using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.DataRepository
{
    public class FacilityRepository : Repository<Facility>, IFacilityRepository
    {
        public FacilityRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }

        public async Task<List<FacilityListByOrganisation>> FacilityListByProviderId(Guid providerUserId, Guid? inviteUserGuid, string roleName)
        {
            SqlParameter[] sqlParameters = new SqlParameter[]
            {
                new SqlParameter("@pProviderGuid", providerUserId),
                new SqlParameter("@pInviteUserGuid", inviteUserGuid),
                new SqlParameter("@pRoleName", roleName),
            };
            List<FacilityListByOrganisation> productList = await _context.Set<FacilityListByOrganisation>().FromSqlRaw("Prc_GetUserFacilitiesByProviderGuid @pProviderGuid, @pInviteUserGuid, @pRoleName", sqlParameters).ToListAsync();
            return productList;
        }
    }
}