using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("WoundTypesChronicUlcerCodeMappings")]
    public class WoundTypesChronicUlcerCodeMappings : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("WoundType")]
        public long WoundTypeId { get; set; }

        [ForeignKey("ChronicUlcerCode")]
        public long ChronicUlcerCodeId { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual WoundTypes? WoundType { get; set; }
        public virtual ChronicUlcerCodes? ChronicUlcerCode { get; set; }
    }
}