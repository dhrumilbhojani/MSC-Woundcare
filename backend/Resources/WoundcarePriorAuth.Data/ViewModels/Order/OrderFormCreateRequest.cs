namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderFormCreateRequest
    {
        public Guid? OrderId { get;set; }
        public List<OrderDocumentRequest>? OrderDocumentRequests { get; set; }
        public List<OrderProductItemsRequest>? ProductItemsRequests { get; set; }
        public string? ShippingSpeed { get; set; }
        public DateTime? ServiceDate { get; set; }
        public Guid ProviderGuid { get; set; }
        public Guid FacilityGuid { get; set; }
        public string? Comment { get; set; }
        public DateOnly? DeliveryDate { get; set; }
    }
}