using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Products")]
    public class Product : BaseEntity
    {
        public Product()
        {
            ProductMediaStorages = new HashSet<ProductMediaStorage>();
            ProductProviderMappings = new HashSet<ProductProviderMapping>();
            ProductSizeMappings = new HashSet<ProductSizeMapping>();
            OrgProductMappings = new HashSet<OrgProductMapping>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [Required, StringLength(200)]
        public string? Name { get; set; }

        [ForeignKey("Manufacturer")]
        public long? ManufactureId { get; set; }

        [StringLength(100)]
        public string? QCode { get; set; }

        public string? ProductDescription { get; set; }

        public decimal? NationalASP { get; set; }

        public int? MUELimit { get; set; }
        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        // Navigation Properties
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Manufacturer? Manufacturer { get; set; }
        public virtual ICollection<ProductMediaStorage> ProductMediaStorages { get; set; }
        public virtual ICollection<ProductProviderMapping> ProductProviderMappings { get; set; }
        public virtual ICollection<ProductSizeMapping> ProductSizeMappings { get; set; }
        public virtual ICollection<OrgProductMapping> OrgProductMappings { get; set; }

    }
}