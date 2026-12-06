using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Organizations")]
    public class Organization : BaseEntity
    {
        public Organization()
        {
            UserRoles = new HashSet<UserRole>();
            Facilities = new HashSet<Facility>();
            UserInvitations = new HashSet<UserInvitation>();
            OrgProducts = new HashSet<OrgProductMapping>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [StringLength(200)]
        public string? OrgName { get; set; }  

        [StringLength(200)]
        public string? AccountHolderName { get; set; }

        [StringLength(200)]
        public string? AccountHolderTitle { get; set; } 

        [StringLength(15)]
        public string? OrgPhoneNo { get; set; }

        [StringLength(15)]
        public string? OrgFax { get; set; }

        [StringLength(100)]
        public string? OrgEmail { get; set; }

        [StringLength(500)]
        public string? ContactName { get; set; }

        [StringLength(20)]
        public string? ContactPhoneNo { get; set; }

        [StringLength(500)]
        public string? ContactEmail { get; set; }

        [ForeignKey("Country")]
        public long? CountryId { get; set; }

        [ForeignKey("State")]
        public long? StateId { get; set; }

        public string? ShippingAddress { get; set; }

        [StringLength(100)]
        public string? City { get; set; }

        [StringLength(15)]
        public string? Zipcode { get; set; }

        [ForeignKey("BillingCountry")]
        public long? BillingCountryId { get; set; }

        [ForeignKey("BillingState")]
        public long? BillingStateId { get; set; }

        public string? BillingAddress { get; set; }

        [StringLength(100)]
        public string? BillingCity { get; set; }

        [StringLength(15)]
        public string? BillingZipcode { get; set; } 

        [StringLength(100)]
        public string? AccountPayableContactName { get; set; }

        [StringLength(100)]
        public string? AccountPayableEmail { get; set; }

        [StringLength(15)]
        public string? AccountPayableMobileNo { get; set; }

        [StringLength(100)]
        public string? BillingContactName { get; set; } 

        [StringLength(100)]
        public string? BillingEmail { get; set; }

        [StringLength(15)]
        public string? BillingMobileNo { get; set; } 

        [StringLength(50)]
        public string? BillerType { get; set; } 

        public long? NPINumber { get; set; }

        [StringLength(50)]
        public string? TaxID { get; set; }

        [StringLength(50)]
        public string? PTAN { get; set; } 

        [StringLength(200)]
        public string? SalesRep { get; set; }

        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public string? OrgFHIRId { get; set; }

        // Navigation Properties
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Country? Country { get; set; }
        public virtual State? State { get; set; }
        public virtual Country? BillingCountry { get; set; }
        public virtual State? BillingState { get; set; }
        public virtual ICollection<UserRole>? UserRoles { get; set; }
        public virtual ICollection<Facility>? Facilities { get; set; }
        public virtual ICollection<UserInvitation>? UserInvitations { get; set; }
        public virtual ICollection<OrgProductMapping>? OrgProducts { get; set; }
    }
}