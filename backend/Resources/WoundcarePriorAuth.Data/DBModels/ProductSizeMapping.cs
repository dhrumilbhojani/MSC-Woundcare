using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("ProductSizeMappings")]
    public class ProductSizeMapping : BaseEntity
    {
        public ProductSizeMapping()
        {
        
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        public Guid UnqGUID { get; set; }

        [ForeignKey("Product")]
        public long ProductId { get; set; }

        [StringLength(50)]
        public string? SizeUnit { get; set; }

        public double? Length { get;set; }

        public double? Width { get; set; }

        public int? MMValue { get; set; }

        public Double? DiscSize { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;
        public string? productSizeFHIRId { get; set; }

        // Navigation Properties
        [JsonIgnore]
        public virtual Product? Product { get; set; }
    }
}