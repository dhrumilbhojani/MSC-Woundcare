using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("WoundTypesICDCodeMappings")]
    public class WoundTypesICDCodeMappings : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("WoundType")]
        public long WoundTypeId { get; set; }

        [ForeignKey("ICDCode")]
        public long ICDCodeId { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual WoundTypes? WoundType { get; set; }
        public virtual ICD10Codes? ICDCode { get; set; }
    }
}