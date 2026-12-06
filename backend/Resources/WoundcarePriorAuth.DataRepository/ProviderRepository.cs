using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Provider;

namespace WoundcarePriorAuth.DataRepository
{
    public class ProviderRepository : Repository<Provider>, IProviderRepository
    {
        public ProviderRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }

        public async Task<List<ProviderListByWhitelabelId>> GetProvidersByRoleAsync(string roleName, string email, long whiteLabelId)
        {
            SqlParameter[] sqlParameters = new SqlParameter[]
            {
                new SqlParameter("@pRoleName", roleName),
                new SqlParameter("@pEmail", email),
                new SqlParameter("@pWhiteLabelId", whiteLabelId)
            };

            return await _context.ProviderListByWhitelabelId.FromSqlRaw("EXEC Prc_GetProvidersByRole @pRoleName, @pEmail, @pWhiteLabelId", sqlParameters).ToListAsync();
        }
    }
}