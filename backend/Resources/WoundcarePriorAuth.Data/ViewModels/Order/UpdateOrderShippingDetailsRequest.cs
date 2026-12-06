namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class UpdateOrderShippingDetailsRequest
    {
        public Guid? OrderId { get; set; }
        public string? Email { get; set; }
        public string? ShippingCarrier { get; set; }
        public string? TrackingNumber { get; set; }
        public string? ShippingSpeed { get; set; }
        public string? ShippingAddress { get; set; }
    }
}