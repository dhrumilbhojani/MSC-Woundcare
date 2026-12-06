using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.Woundtype
{
    public class WoundtypeListByWhitelabel
    {
        public long Id { get; set; }
        public string? Name { get; set; } = "";
        public Guid UnqGUID { get; set; }
    }
}
