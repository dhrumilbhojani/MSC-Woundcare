namespace WoundcarePriorAuth.Data.ViewModels.Product
{
    public class SelectedProductDetails
    {
        public Guid? UnqGUID { get; set; }
        public long Id { get; set; }
        public string? ProductDescription { get; set; }
        public string? Name { get; set; }
        public string? QCode { get; set; }
        public string? ManufacturerName { get; set; }
        public string? SalesRep { get; set; }
        public List<SelectedProductSizeDetail>? SelectedOrderProductSizeDetails { get; set; }
    }

    public class SelectedProductSizeDetail
    {
        public Guid? UnqGUID { get; set; }
        public long Id { get; set; }
        public double? Width { get; set; }
        public double? Length { get; set; }
        public int? MMValue { get; set; }
        public string? SizeUnit { get; set; }
        public double? DiscSize { get; set; }
    }
}