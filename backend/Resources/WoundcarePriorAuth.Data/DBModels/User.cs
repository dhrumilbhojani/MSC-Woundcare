using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Users")]
    public class User : BaseEntity
    {
        public User()
        {
            UserRoles = new HashSet<UserRole>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [StringLength(200)]
        public string? EntraUserId { get; set; } 

        [Required]
        [StringLength(200)]
        public string Email { get; set; } 

        [StringLength(100)]
        public string? FirstName { get; set; }

        [StringLength(100)]
        public string? LastName { get; set; } 

        [StringLength(50)]
        public string? PhoneNumber { get; set; } 

        [StringLength(200)]
        public string? UserName { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; }
        public virtual ICollection<UserRole> UserRoles { get; set; }
    }
}