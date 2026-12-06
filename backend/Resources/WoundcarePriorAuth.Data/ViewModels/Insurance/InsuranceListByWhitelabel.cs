using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.Insurance
{
    public class InsuranceListByWhitelabel
    {
        public long Id { get; set; }
        public string? Name { get; set; } = "";
        public string? PhoneNo { get; set; } = "";
        public Guid UnqGUID { get; set; }
    }
}
