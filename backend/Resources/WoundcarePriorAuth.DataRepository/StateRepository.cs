using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System.Data.SqlTypes;
using System.Data;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.State;

namespace WoundcarePriorAuth.DataRepository
{
    public class StateRepository : Repository<State>, IStateRepository
    {
        public StateRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
        public async Task<GenericGridVM<StateList>> GetStateList(PagingInfoVM request)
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
                    new SqlParameter("@pTotalCount", totalCount)
                    {
                        Direction = ParameterDirection.Output,
                        SqlDbType = SqlDbType.Int
                    }
            };

            List<StateList> stateList = await _context.Set<StateList>().FromSqlRaw("Prc_GetStateList @pPageNumber, @pRowsPerPage, @pOrderBy, @pKeyWord, @pTotalCount OUT", sqlParameters).ToListAsync();
            GenericGridVM<StateList> genericGridVM = new GenericGridVM<StateList>
            {
                List = stateList.AsQueryable(),
                TotalCount = (int)sqlParameters[sqlParameters.Length - 1].Value
            };

            return genericGridVM;

        }
    }
}