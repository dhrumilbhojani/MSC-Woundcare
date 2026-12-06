namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderFormStatusUpdateRequest
    {
        public Guid? OrderId { get; set; }
        public string? OrderFormStatus { get; set; }
        public string? Email { get; set; }
        public string? Comment { get; set; }
        public bool? IsEmailSentToProvider { get; set; }
        public string? ShippingCarrier { get; set; }
        public string? TrackingNumber { get; set; }
        public string? ShippingSpeed { get; set; }
        public string? ShippingAddress { get; set; }
    }
}