using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("RoleAccessRights")]
    public class RoleAccessRight : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("Role")]
        public long RoleId { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("Menu")]
        public long MenuId { get; set; }

        public bool IsDeleted { get; set; }

        // Navigation Properties
        public virtual Role? Role { get; set; }
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Menu? Menu { get; set; }
    }
}