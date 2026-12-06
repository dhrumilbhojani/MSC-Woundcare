using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderProductItemsRequest
    {
        public Guid? OrderProductItemGuid { get; set; }
        public long? OrderId { get; set; }

        public long ProductId { get; set; }

        public long ProductSizeMappingId { get; set; }

        public int Quantity { get; set; }

        public string? SizeDesc { get; set; }

        public string? SizeUnit { get; set; }

        [Column(TypeName = "decimal(18,7)")]
        public decimal? Area { get; set; }

        [Column(TypeName = "decimal(18,7)")]
        public decimal? Price { get; set; }
        
        [Column(TypeName = "decimal(18,7)")]

        public decimal NetAmt { get; set; }
        [Column(TypeName = "decimal(18,7)")]

        public decimal? DiscountPer { get; set; }
        [Column(TypeName = "decimal(18,7)")]

        public decimal? DiscountAmt { get; set; }
        [Column(TypeName = "decimal(18,7)")]

        public decimal? GrossAmt { get; set; }


    }
}