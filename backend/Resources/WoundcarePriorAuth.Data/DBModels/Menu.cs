using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    public class Menu : BaseEntity
    {
        public Menu()
        {
            RoleAccessRights = new HashSet<RoleAccessRight>();
            OperationPermissions = new HashSet<OperationPermission>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required]
        [MaxLength(100)]
        public string MenuName { get; set; } = string.Empty;

        [MaxLength(100)]
        public string? PathName { get; set; }

        public bool IsSideBarMenu { get; set; }

        [MaxLength(100)]
        public string? ComponentName { get; set; }
        [StringLength(100)]
        public string? SidebarPathname { get; set; }
        public string? Icon { get; set; }
        public bool IsDeleted { get; set; }
        public int? MenuOrder { get; set; }

        // Navigation Property
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual ICollection<RoleAccessRight> RoleAccessRights { get; set; }
        public virtual ICollection<OperationPermission> OperationPermissions { get; set; }
    }
}