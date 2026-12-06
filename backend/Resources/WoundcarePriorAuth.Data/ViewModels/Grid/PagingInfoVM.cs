using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.Grid
{
    public class PagingInfoVM
    {
        /// <summary>
        /// Page number for grid
        /// </summary>
        public int PageNumber { get; set; }
        /// <summary>
        /// Rows per page for grid
        /// </summary>
        public int RowsPerPage { get; set; }
        /// <summary>
        /// Guid of company
        /// </summary>
        public string? WhiteLabelName { get; set; }
        /// <summary>
        /// Columns for sorting
        /// </summary>
        public SortColumn? SortColumns { get; set; }
        /// <summary>
        /// Search text
        /// </summary>
        public string? SearchText { get; set; }

    }
    public class SortColumn
    {
        public string? SortColumnName { get; set; }
        public string? SortOrder { get; set; }
    }
}