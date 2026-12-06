using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json;
using System.Data;
using System.Data.SqlTypes;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.Order;
using WoundcarePriorAuth.Data.ViewModels.Product;
using WoundcarePriorAuth.Data.ViewModels.SPModel;

namespace WoundcarePriorAuth.DataRepository
{
    public class OrderRepository : Repository<Order>, IOrderRepository
    {
        public OrderRepository(WoundcarePriorAuthDbContext context) : base(context)
        {

        }

        public async Task<GenericGridVM<OrderListVM>> orderList(PagingInfoVM request, Guid? userInviteGuid)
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
                new SqlParameter("@pUserInviteGUId", userInviteGuid),
                new SqlParameter("@pTotalCount", totalCount)
                {
                    Direction = ParameterDirection.Output,
                    SqlDbType = SqlDbType.Int
                }
            };

            List<OrderListVM> orderLists = await _context.Set<OrderListVM>().FromSqlRaw("Prc_GetOrderList @pPageNumber, @pRowsPerPage, @pOrderBy, @pKeyWord, @pUserInviteGUId, @pTotalCount OUT", sqlParameters).ToListAsync();
            GenericGridVM<OrderListVM> genericGridVM = new GenericGridVM<OrderListVM>
            {
                List = orderLists.AsQueryable(),
                TotalCount = (int)sqlParameters[sqlParameters.Length - 1].Value
            };

            return genericGridVM;
        }

        public async Task<OrderListByInviteGuidVM> GetOrderCountsByInviteGuid(Guid userInviteGuid)
        {
            SqlParameter[] sqlParameters = new SqlParameter[]
            {
                new SqlParameter("@pUserInviteGuid", userInviteGuid)
            };

            List<OrderListByInviteGuidVM> dashBoardCountList = await _context.Set<OrderListByInviteGuidVM>().FromSqlRaw("Prc_GetOrderDashboardCountsByInviteGuid @pUserInviteGuid", sqlParameters).ToListAsync();

            return dashBoardCountList?.FirstOrDefault();
        }

        public async Task<OrderDetailSPResponse?> GetOrderDetailByGuid(Guid orderGuid, Guid? userInviteGuid)
        {
            SqlParameter[] param = new SqlParameter[] 
            {
                new SqlParameter("@pOrderGuid", orderGuid),  
                new SqlParameter("@pUserInviteGuid", userInviteGuid) 
            };
            

            var jsonResult =  _context.Set<JsonResultModel>().FromSqlRaw("Prc_GetOrderDetailByGuid @pOrderGuid, @pUserInviteGuid", param).AsEnumerable().FirstOrDefault();

            if (jsonResult?.JsonData != null) 
            {
                var orderDetail = JsonConvert.DeserializeObject<OrderDetailSPResponse>(jsonResult.JsonData!);
                return orderDetail!;
            }
            return null;
        }
    }
}