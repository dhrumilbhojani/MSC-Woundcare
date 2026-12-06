using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("UserRoles")]
    public class UserRole : BaseEntity
    {
        public UserRole()
        {
            Providers = new HashSet<Provider>();
            UserFacilityMappings = new HashSet<UserFacilityMapping>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("User")]
        public long UserId { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("Role")]
        public long RoleId { get; set; }

        [ForeignKey("Organization")]
        public long? OrganizationId { get; set; }

        [ForeignKey("UserInvitation")]
        public long UserInviteId { get; set; }

        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; }

        // Navigation Properties
        public virtual User? User { get; set; }
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Role? Role { get; set; }
        public virtual Organization? Organization { get; set; }
        public virtual UserInvitation? UserInvitation { get; set; }
        public virtual ICollection<Provider> Providers { get; set; }
        public virtual ICollection<UserFacilityMapping> UserFacilityMappings { get; set; }
    }
}