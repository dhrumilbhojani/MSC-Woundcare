using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("UserFacilityMappings")]
    public class UserFacilityMapping : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("Facility")]
        public long FacilityId { get; set; }

        [ForeignKey("UserRole")]
        public long UserRoleId { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; } = false;

        // Navigation Properties
        public virtual Facility? Facility { get; set; }
        public virtual UserRole? UserRole { get; set; }
    }
}