using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("ProductMediaStorage")]
    public class ProductMediaStorage : BaseEntity
    {
        public ProductMediaStorage()
        {
        
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        public Guid UnqGUID { get; set; }

        [ForeignKey("Product")]
        public long ProductId { get; set; }

        [StringLength(500)]
        public string? DocumentUrl { get; set; }

        [StringLength(100)]
        public string? DocumentName { get; set; }
        
        [StringLength(50)]
        public string? DocumentExtention { get; set; }

        [StringLength(50)]
        public string? DocumentSize { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        // Navigation Properties
        public virtual Product? Product { get; set; }
    }
}