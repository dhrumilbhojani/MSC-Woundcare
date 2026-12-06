using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Data.SqlTypes;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.SPModel;

namespace WoundcarePriorAuth.DataRepository
{
    public class UserRepository : Repository<User>, IUserRepository
    {
        public UserRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }

        public async Task<GenericGridVM<UserInvitationListVM>> UserInvitationList(PagingInfoVM request, Guid? whitelabelGuid)
        {
            string sortColumns = "Id desc";
            int totalCount = 0;

            if (request.SortColumns != null && !string.IsNullOrEmpty(request.SortColumns.SortColumnName) &&
               !string.IsNullOrEmpty(request.SortColumns.SortOrder))
            {
                sortColumns = request.SortColumns.SortColumnName;
                sortColumns += string.Format(" {0}", request.SortColumns.SortOrder);
            }

            SqlParameter[] sqlParameters = new SqlParameter[]
            {
                new SqlParameter("@pPageNumber", request.PageNumber),
                new SqlParameter("@pRowsPerPage", request.RowsPerPage),
                new SqlParameter("@pOrderBy", !String.IsNullOrEmpty(sortColumns) ? sortColumns : SqlString.Null),
                new SqlParameter("@pKeyWord",  request.SearchText ?? SqlString.Null),
                new SqlParameter("@pWhiteLabelGuid", (object?)whitelabelGuid ?? DBNull.Value),
                new SqlParameter("@pTotalCount", totalCount)
                {
                    Direction = ParameterDirection.Output,
                    SqlDbType = SqlDbType.Int
                }
            };

            List<UserInvitationListVM> userInvitationLists = await _context.Set<UserInvitationListVM>().FromSqlRaw("Prc_GetUserInvitationList @pPageNumber, @pRowsPerPage, @pOrderBy, @pKeyWord, @pWhiteLabelGuid, @pTotalCount OUT", sqlParameters).ToListAsync();
            GenericGridVM<UserInvitationListVM> genericGridVM = new GenericGridVM<UserInvitationListVM>
            {
                List = userInvitationLists.AsQueryable(),
                TotalCount = (int)sqlParameters[sqlParameters.Length - 1].Value
            };

            return genericGridVM;
        }
    }
}