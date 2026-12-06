using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("WoundTypes")]
    public class WoundTypes : BaseEntity
    {
        public WoundTypes() 
        {
            WoundTypesICDCodeMappings = new HashSet<WoundTypesICDCodeMappings>();
            WoundTypesChronicUlcerCodeMappings = new HashSet<WoundTypesChronicUlcerCodeMappings>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [StringLength(100)]
        public string? Name { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public virtual WhiteLabel? WhiteLabel { get; set; }

        public virtual ICollection<WoundTypesICDCodeMappings> WoundTypesICDCodeMappings { get; set; }
        public virtual ICollection<WoundTypesChronicUlcerCodeMappings> WoundTypesChronicUlcerCodeMappings { get; set; }

    }
}