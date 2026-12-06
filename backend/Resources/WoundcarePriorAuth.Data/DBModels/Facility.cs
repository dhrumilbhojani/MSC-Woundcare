using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Facilities")]
    public class Facility : BaseEntity
    {
        public Facility()
        {
            UserFacilityMappings = new HashSet<UserFacilityMapping>();
            //Facilities = new HashSet<Facility>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("Organization")]
        public long OrganizationId { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required, StringLength(200)]
        public string? Name { get; set; }

        [StringLength(15)]
        public string? FacilityType { get; set; }

        [ForeignKey("Country")]
        public long CountryId { get; set; }

        [ForeignKey("State")]
        public long StateId { get; set; }

        public string? Address { get; set; }

        [StringLength(100)]
        public string? City { get; set; }

        [StringLength(15)]
        public string? Zipcode { get; set; }

        [StringLength(15)]
        public string? FacilityPhoneNo { get; set; }

        [StringLength(100)]
        public string? FacilityEmail { get; set; }

        [StringLength(100)]
        public string? FacilityContactName { get; set; }

        [StringLength(15)]
        public string? FacilityContactPhoneNo { get; set; }

        [StringLength(100)]
        public string? FacilityContactEmail { get; set; }

        [StringLength(100)]
        public string? FacilityContactFax { get; set; }

        public string? AdditionalInformation { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public string? FacilityFHIRId { get; set; }

        // Navigation Properties
        public virtual Organization? Organization { get; set; }
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Country? Country { get; set; }
        public virtual State? State { get; set; }
        public virtual ICollection<UserFacilityMapping> UserFacilityMappings { get; set; }
        //public virtual ICollection<Facility> Facilities { get; set; }
    }
}