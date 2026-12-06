using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("WhiteLabels")]
    public class WhiteLabel : BaseEntity
    {
        public WhiteLabel()
        {
            Roles = new HashSet<Role>();
            Organizations = new HashSet<Organization>();
            UserRoles = new HashSet<UserRole>();
            Menus = new HashSet<Menu>();
            RoleAccessRights = new HashSet<RoleAccessRight>();
            OperationPermissions = new HashSet<OperationPermission>();
            Manufacturers = new HashSet<Manufacturer>();
            Providers = new HashSet<Provider>();
            Facilities = new HashSet<Facility>();
            UserInvitations = new HashSet<UserInvitation>();
            ChronicUlcerCodes = new HashSet<ChronicUlcerCodes>();
            ICD10Codes = new HashSet<ICD10Codes>();
            WoundTypes = new HashSet<WoundTypes>();
            Insurances = new HashSet<Insurance>();
        }
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [StringLength(100)]
        public string? Domain { get; set; }

        [StringLength(200)]
        public string? MainDomain { get; set; }

        [StringLength(500)]
        public string? LogoUrl { get; set; }

        [StringLength(500)]
        public string? FaviconIconUrl { get; set; }

        [StringLength(200)]
        public string? SenderEmail { get; set; }

        [StringLength(500)]
        public string? CCEmailAddress { get; set; }

        [StringLength(500)]
        public string? BCCEmailAddress { get; set; }

        [StringLength(100)]
        public string TopLevelDomain { get; set; }

        [StringLength(500)]
        public string ReplyTo { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }

        public virtual ICollection<Role> Roles { get; set; }
        public virtual ICollection<Organization> Organizations { get; set; }
        public virtual ICollection<UserRole> UserRoles { get; set; }
        public virtual ICollection<Menu> Menus { get; set; }
        public virtual ICollection<RoleAccessRight> RoleAccessRights { get; set; }
        public virtual ICollection<OperationPermission> OperationPermissions { get; set; }
        public virtual ICollection<Manufacturer> Manufacturers { get; set; }
        public virtual ICollection<Provider> Providers { get; set; }
        public virtual ICollection<Facility> Facilities { get; set; }
        public virtual ICollection<UserInvitation> UserInvitations { get; set; }
        public virtual ICollection<ChronicUlcerCodes> ChronicUlcerCodes { get; set; }
        public virtual ICollection<ICD10Codes> ICD10Codes { get; set; }
        public virtual ICollection<WoundTypes> WoundTypes { get; set; }

        public virtual ICollection<Insurance> Insurances { get;set; }
    }
}