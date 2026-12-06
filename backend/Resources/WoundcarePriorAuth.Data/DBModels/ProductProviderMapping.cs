using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("ProductProviderMappings")]
    public class ProductProviderMapping : BaseEntity
    {
        public ProductProviderMapping()
        {
        
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        public Guid UnqGUID { get; set; }

        [ForeignKey("Product")]
        public long ProductId { get; set; }

        [ForeignKey("Provider")]
        public long ProviderId { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        // Navigation Properties
        public virtual Product? Product { get; set; }
        public virtual Provider? Provider { get; set; }
    }
}