using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Providers")]
    public class Provider : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("UserRole")]
        public long UserRoleId { get; set; }

        [Required, StringLength(100)]
        public string? FirstName { get; set; } 

        [StringLength(100)]
        public string? LastName { get; set; }

        [StringLength(200)]
        public string? Org { get; set; } 

        [StringLength(100)]
        public string? Title { get; set; } 

        [StringLength(100)]
        public string? Email { get; set; } 

        [StringLength(15)]
        public string? Phone { get; set; }

        public string? ShippingAddress { get; set; } 

        [StringLength(100)]
        public string? PhysicianNPI { get; set; } 

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;
        public string? PhysicanPTAN { get; set; }
        public string? ProviderFHIRId { get; set; }

        // Navigation Properties
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual UserRole? UserRole { get; set; }
    }
}