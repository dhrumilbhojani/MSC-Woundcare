using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.Data.ViewModels.Product
{
    public class ProductListByProvider
    {
        public long Id { get; set; }
        public string? Name { get; set; } = "";
        public Guid UnqGUID { get; set; }
        public string? QCode { get; set; }
        public string? ProductDescription { get; set; }
        public decimal? NationalASP { get; set; }
        public int? MUELimit { get; set; }
        public string ManufactureName { get; set; } = "";
        public decimal? DiscountRate { get; set; }
        public decimal? DiscountPrice { get; set; }
        public List<ProductSizeMapping>? ProductSize { get; set; }

    }
}
