namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class ProductDetail
    {
        public Guid? UnqGUID { get; set; }
        public Guid? ProductSizeMappingUnqGUID { get; set; }
        public long ProductId { get; set; }
        public long ProductSizeMappingId { get; set; }
        public int Quantity { get; set; }
        public decimal? DiscountAmt { get; set; }
        public decimal? DiscountPer { get; set; }
        public decimal? GrossAmt { get; set; }
        public decimal? Price { get; set; }
        public decimal? Area { get; set; }
        public decimal? NetAmt { get; set; }
        public decimal? NationalASP { get; set; }
        public string? SizeDesc { get; set; }
        public string? ProductName { get; set; }
        public string? ManufacturerName { get; set; }
        public string? QCode { get; set; }
        public int? MUELimit { get; set; }
        public double? Length { get; set; }
        public double? Width { get; set; }
        public int? MMValue { get; set; }
        public double? DiscSize { get; set; }
        public string? SizeUnit { get; set; }
    }
}