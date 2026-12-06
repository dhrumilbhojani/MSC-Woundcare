using WoundcarePriorAuth.Data.ViewModels.Insurance;

using WoundcarePriorAuth.Data.ViewModels.Product;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderDetailResponse
    {
        public long? Id { get; set; }
        public PatientWrapper? Patient { get; set; }
        public List<CartItem>? Cart { get; set; }
        public List<OrderImage>? OrderImages { get; set; }
        public List<OrderHistoryDetails>? OrderHistoryDetails { get; set; }
        public List<SelectedProductDetails>? SelectedProductDetails { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime CreatedOn { get; set; }
        public string? OrderId { get; set; }
        public string? IVRStatus { get; set; }
        public string? OrderStatus { get; set; }
        public patientWound wound { get; set; }
        public Guid? EpisodeId { get; set; }

        public DateOnly? DeliveryDate { get; set; }
    }

    public class patientWound
    {
        public Wound wound { get; set; }
        public Therapy therapy { get; set; }
        public ApplicationHistory applicationHistory { get; set; }
        public FacilityInfo facility { get; set; }
    }

    public class PatientWrapper
    {
        public ProviderInfo? ProviderInfo { get; set; }
        public PatientDetail? Patient { get; set; }
        public ServiceInfo? ServiceInfo { get; set; }
        public InsuranceVM? primaryInsurance { get; set; }
        public InsuranceVM? secondaryInsurance { get; set; }
    }

    public class ProviderInfo
    {
        public Guid? ProviderId { get; set; }
        public Guid? FacilityId { get; set; }
        public string? ProviderName { get; set; }
        public string? FacilityName { get; set; }
        public string? FacilityPhoneNo { get; set; }
        public string? Address { get; set; }
        public string? PhysicianNPI { get; set; }
        public string? ProviderEmail { get; set; }
        public string? ProviderTitle { get; set; }
        public string? SalesRep { get; set; }
        public string? FacilityContactPhoneNo { get; set; }
        public string? FacilityContactEmail { get; set; }
        public string? FacilityContactName { get; set; }
    }

    public class PatientDetail
    {
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public DateOnly? Dob { get; set; }
        public string? Gender { get; set; }
        public string? Address { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
    }

    public class ServiceInfo
    {
        public DateTime? ExpectedServiceDate { get; set; }
        public string? ShippingSpeed { get; set; }
        public DateTime? ExpectedDeliveryDate { get; set; }
        public string? ShippingCarrier { get; set; }
        public string? ShippingAddress { get; set; }
        public string? TrackingNumber { get; set; }
        public DateOnly? DeliveryDate { get; set; }
    }

    public class CartItem
    {
        public Guid? UnqGUID { get; set; }
        public long ProductId { get; set; }
        public string? ProductName { get; set; }
        public string? QCode { get; set; } // If qCode must be PascalCase -> QFileCode or QCode
        public decimal? NationalASP { get; set; }
        public string? ManufactureName { get; set; }
        public decimal? DiscountRate { get; set; }
        public decimal? DiscountPrice { get; set; }
        public decimal? MueLimit { get; set; }
        public SizeDetail? Size { get; set; }
        public int Quantity { get; set; }
        public decimal? ItemTotal { get; set; }
        public decimal? GrossAmount { get; set; }
    }

    public class SizeDetail
    {
        public long Id { get; set; }
        public Guid? ProductSizeMappingUnqGUID { get; set; }
        public string? Label { get; set; }
        public decimal? Area { get; set; }
        public decimal? Price { get; set; }
        public double? Width { get; set; }
        public double? Length { get; set; }
        public string? SizeUnit { get; set; }
        public double? DiscSize { get; set; }
        public int? MMValue { get; set; }
    }

    
}