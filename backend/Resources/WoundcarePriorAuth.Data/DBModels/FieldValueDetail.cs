using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("FieldValueDetails")]
    public class FieldValueDetail : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("WoundType")]
        public long? WoundTypeId { get; set; }

        [StringLength(100)]
        public string? FieldName { get; set; }

        [StringLength(100)]
        public string? ValueDesc { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual WoundTypes? WoundType { get; set; }
    }
}