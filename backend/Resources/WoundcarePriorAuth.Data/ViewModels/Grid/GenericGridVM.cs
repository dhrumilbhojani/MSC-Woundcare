using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.Grid
{
    public class GenericGridVM<T>
    {
        /// <summary>
        /// Records for grid
        /// </summary>
        public IQueryable<T>? List { get; set; }
        /// <summary>
        /// Total counts of grid
        /// </summary>
        public int TotalCount { get; set; }
    }
}