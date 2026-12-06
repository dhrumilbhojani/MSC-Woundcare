using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("ICD10Codes")]
    public class ICD10Codes : BaseEntity
    {
        public ICD10Codes() 
        {
            WoundTypesICDCodeMappings = new HashSet<WoundTypesICDCodeMappings>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required, StringLength(100)]
        public string? Name { get; set; }

        [StringLength(300)]
        public string? Label { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual ICollection<WoundTypesICDCodeMappings> WoundTypesICDCodeMappings { get; set; }
    }
}