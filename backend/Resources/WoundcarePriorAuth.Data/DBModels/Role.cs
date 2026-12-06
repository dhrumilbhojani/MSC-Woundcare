using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Roles")]
    public class Role : BaseEntity
    {
        public Role()
        {
            RoleAccessRights = new HashSet<RoleAccessRight>();
            UserRoles = new HashSet<UserRole>();
            OperationPermissions = new HashSet<OperationPermission>();
            UserInvitations = new HashSet<UserInvitation>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required]
        [StringLength(100)]
        public string? RoleName { get; set; } 

        [StringLength(200)]
        public string? Description { get; set; }

        public bool IsDeleted { get; set; }

        public bool IsActive { get; set; }

        public virtual WhiteLabel? WhiteLabel { get; set; }

        public virtual ICollection<RoleAccessRight> RoleAccessRights { get; set; }
        public virtual ICollection<UserRole> UserRoles { get; set; }
        public virtual ICollection<OperationPermission> OperationPermissions { get; set; }
        public virtual ICollection<UserInvitation> UserInvitations { get; set; }
    }
}