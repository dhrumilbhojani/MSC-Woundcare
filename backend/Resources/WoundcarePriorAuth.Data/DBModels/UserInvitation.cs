using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("UserInvitations")]
    public class UserInvitation : BaseEntity
    {
        public UserInvitation()
        {
            UserRoles = new HashSet<UserRole>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [Required, StringLength(100)]
        public string? FirstName { get; set; } 

        [StringLength(100)]
        public string? LastName { get; set; } 

        [StringLength(100)]
        public string? Email { get; set; } 

        [StringLength(15)]
        public string? Phone { get; set; } 

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("Role")]
        public long RoleId { get; set; }

        [ForeignKey("Organization")]
        public long? OrganizationId { get; set; }

        public string? Facilities { get; set; }  

        public bool IsInvitationAccepted { get; set; } = false;

        public bool? IsActive { get; set; }

        public bool IsDeleted { get; set; } = false;

        public DateTime? OnboardingDate { get; set; }
        public int? InviteCount { get; set; }
        public DateTime? LastInviteSentOn {  get; set; }

        // Navigation Properties
        public virtual Role? Role { get; set; }
        public virtual Organization? Organization { get; set; }
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual ICollection<UserRole> UserRoles { get; set; }
    }
}