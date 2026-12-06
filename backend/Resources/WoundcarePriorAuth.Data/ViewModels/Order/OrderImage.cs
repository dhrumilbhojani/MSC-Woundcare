namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderImage
    {
        public Guid UnqGUID { get; set; }
        public long Id { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? CreatedOn { get; set; }
        public string? DocumentName { get; set; }
        public string? DocumentType { get; set; }
        public string? RoleName { get; set; }
        public string? DocumentPath { get; set; }
    }
}