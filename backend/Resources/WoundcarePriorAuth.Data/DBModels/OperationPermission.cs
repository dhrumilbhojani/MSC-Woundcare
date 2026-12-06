using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("OperationPermissions")]
    public class OperationPermission : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required]
        [MaxLength(100)]
        public string OperationName { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? OperationDescription { get; set; }

        [ForeignKey("Role")]
        public long RoleId { get; set; }

        [ForeignKey("Menu")]
        public long? MenuId { get; set; }

        public bool IsDeleted { get; set; }

        // Navigation Properties
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Role? Role { get; set; }
        public virtual Menu? Menu { get; set; }
    }
}