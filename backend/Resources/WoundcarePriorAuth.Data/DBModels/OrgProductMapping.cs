using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("OrgProductMappings")]
    public class OrgProductMapping : BaseEntity
    {
        public OrgProductMapping()
        {
        
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("Whitelabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("Organization")]
        public long OrganizationId { get; set; }

        [ForeignKey("Product")]
        public long ProductId { get; set; }

        public decimal? DiscountRate { get; set; }

        public decimal? Price { get; set; }

        public bool IsDeleted { get; set; } = false;

        public bool IsActive { get; set; } = true;

        // Navigation Properties
        public virtual Product? Product { get; set; }
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Organization? Organization { get; set; }

    }
}