using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.Insurance
{
    public class InsuranceVM
    {
        public string insuranceId { get; set; }
        public string? insuranceText { get; set; }

        public Guid? UnqGUID { get; set; }

        public long WhiteLabelId { get; set; }

        [Required, StringLength(100)]
        public string? subscriber { get; set; }
        [StringLength(100)]
        public string? subscriberName { get; set; }
        [StringLength(100)]
        public string? relationshipToPatient { get; set; }
        [StringLength(100)]
        public string? subscriberPhone { get; set; }
        [StringLength(20)]
        public string? payerPhone { get; set; }

        public string planType { get; set; }
        public string memberId { get; set; }
        public string physicianStatus { get; set; }
        public bool? hasSecondaryInsurance { get; set; }
    }
}
