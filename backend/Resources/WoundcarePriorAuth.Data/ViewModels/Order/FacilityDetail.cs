namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class FacilityDetail
    {
        public long Id { get; set; }
        public Guid UnqGUID { get; set; }
        public string? FacilityName { get; set; }
        public string? FacilityPhoneNo { get; set; }
        public string? Address { get; set; }
        public string? FacilityContactPhoneNo { get; set; }
        public string? FacilityContactEmail { get; set; }
        public string? FacilityContactName { get; set; }
    }
}