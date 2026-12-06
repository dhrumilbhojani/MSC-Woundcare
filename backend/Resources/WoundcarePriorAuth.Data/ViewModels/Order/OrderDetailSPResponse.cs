using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderDetailSPResponse
    {
        public long Id { get; set; }
        public string? FullName { get; set; }
        public string? PatientFirstName { get; set; }
        public string? PatientLastName { get; set; }
        public DateOnly? PatientDOB { get; set; }
        public string? EmailComments { get; set; }
        public string? ShippingAddress { get; set; }
        public string? ShippingCarrier { get; set; }
        public string? ShippingSpeed { get; set; }

        public DateOnly? DeliveryDate { get; set; }
        public DateTime? ServiceDate { get; set; }
        public DateTime CreatedOn { get; set; }
        public string? OrderId { get; set; }
        public string? CreatedBy { get; set; }
        public string? TrackingNumber { get; set; }
        public string? IVRStatus { get; set; }
        public string? OrderStatus { get; set; }
        public string? ProviderNotification { get; set; }
        public Guid? EpisodeId { get; set; }
        public string ServiceFHIRId { get; set; }

        // CHILD OBJECTS (JSON ARRAYS)
        public List<ProviderDetail>? ProviderDetail { get; set; }
        public List<FacilityDetail>? FacilityDetail { get; set; }
        public List<OrderImage>? OrderImages { get; set; }
        public List<ProductDetail>? ProductDetails { get; set; }
        public List<OrderHistoryDetails>? OrderHistoryDetails { get; set; }
        public List<SelectedProductDetails>? SelectedProductDetails { get; set; }
    }
}