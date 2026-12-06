using System.ComponentModel.DataAnnotations;

namespace WoundcarePriorAuth.Common.Enums
{
    public enum IVRFormStatus
    {

        [Display(Name = "N/A")]
        NA = 1,

        [Display(Name = "Pending")]
        Pending = 2,

        [Display(Name = "Sent to mfg")]
        SentToManufacturer = 3,

        [Display(Name = "Verified")]
        Verified = 4,

        [Display(Name = "Rejected")]
        Rejected = 5
    }
}