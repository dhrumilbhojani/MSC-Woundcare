using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("OrderProductItems")]
    public class OrderProductItem : BaseEntity
    {
        public OrderProductItem()
        {
            //RoleAccessRights = new HashSet<RoleAccessRight>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("Order")]
        public long OrderId {  get; set; }
        
        [ForeignKey("Product")]
        public long ProductId { get; set; }

        [ForeignKey("ProductSizeMapping")]
        public long ProductSizeMappingId { get; set; }

        public int Quantity { get; set; }

        [StringLength(50)]
        public string? SizeDesc { get; set; }

        [StringLength(20)]
        public string? SizeUnit { get; set; }

        public decimal? Area { get; set; }
        
        public decimal Price { get; set; }

        public decimal NetAmt { get; set; }

        public decimal? DiscountPer { get; set; }

        public decimal? DiscountAmt { get; set; }

        public decimal? GrossAmt { get; set; }

        public bool IsDeleted { get; set; }
        public string? ProductItemFHIRId { get; set; }

        public virtual Order Order { get; set; }
        public virtual Product Product { get; set; }
        public virtual ProductSizeMapping ProductSizeMapping { get; set; }

    }
}