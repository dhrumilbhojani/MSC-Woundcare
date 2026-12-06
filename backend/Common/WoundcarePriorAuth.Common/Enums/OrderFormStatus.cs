using System.ComponentModel.DataAnnotations;

namespace WoundcarePriorAuth.Common.Enums
{
    public enum OrderFormStatus
    {
        [Display(Name = "Pending")]
        Pending = 1,

        [Display(Name = "Submitted to mfg")]
        SubmittedToManufacturer = 2,

        [Display(Name = "Confirmed by mfg")]
        ConfirmedByManufacturer = 3
    }
}
