using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.State
{
    public class StateList
    {
        /// <summary>
        /// Unique id of the State
        /// </summary>
        public long Id { get; set; }

        /// <summary>
        ///  Unique id of the State
        /// </summary>
        public Guid? UnqGUID { get; set; }

        /// <summary>
        ///  Country ID of the State
        /// </summary>
        public long? CountryID { get; set; }

        /// <summary>
        /// Name of State
        /// </summary>
        public string? Name { get; set; }
    }
}
