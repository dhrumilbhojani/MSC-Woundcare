using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Manufacturers")]
    public class Manufacturer : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required, StringLength(200)]
        public string? Name { get; set; }

        [StringLength(200)]
        public string? Email { get; set; } 

        [StringLength(15)]
        public string? Phone { get; set; }

        public string? Address { get; set; }

        public bool IsDeleted { get; set; }

        public bool IsActive { get; set; }

        // Navigation Property
        public virtual WhiteLabel? WhiteLabel { get; set; }
    }
}