namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderHistoryDetails
    {
        public Guid UnqGUID { get; set; }
        public string? Comment { get; set; }
        public string? Status { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? CreatedOn { get; set; }
    }
}