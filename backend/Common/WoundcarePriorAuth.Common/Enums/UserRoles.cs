using System.ComponentModel.DataAnnotations;

namespace WoundcarePriorAuth.Common.Enums
{
    public enum UserRoles
    {
        [Display(Name = "Admin")]
        Admin = 1,

        [Display(Name = "Order Admin")]
        OrderAdmin = 2,

        [Display(Name = "Healthcare Provider")]
        HealthcareProvider = 3,

        [Display(Name = "Office Manager")]
        OfficeManager = 4
    }
}