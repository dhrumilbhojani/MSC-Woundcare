using Microsoft.AspNetCore.Http;
using WoundcarePriorAuth.Data.ViewModels.Insurance;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderRequest
    {
        public long? Id { get; set; }
        public Guid? UnqGUID { get; set; }

        public Guid WhiteLabelId { get; set; } 

        public Guid ProviderId {  get; set; }

        public Guid FacilityId { get; set; } 

        public Guid? EpisodeId { get; set; }

        public string PatientFirstName { get; set; }

        public string PatientLastName { get; set; } 

        public string? PatientGender { get; set; }
        public string? PatientAddress { get; set; }
        public string? PatientPhone { get; set; }
        public string? PatientEmail { get; set; }
        public DateOnly PatientDOB { get; set; }
        public DateOnly? DeliveryDate { get; set; }

        public DateTime? ServiceDate { get; set; }
        public string? OrderDate { get; set; }

        public string? OrderStatus { get; set; }

        public string? IVRStatus { get; set; } 

        public string? ShippingCarrier { get; set; }

        public string? TrackingNumber { get; set; }

        public string? ShippingSpeed { get; set; } 

        public string? ShippingAddress { get; set; }

        public bool ProviderNotification { get; set; } 

        public string? EmailComments { get; set; }

        public string? DocumentType { get; set; }
        public Guid? LoggedInUserGuid { get; set; } 

        public long ICDCodePrimary { get; set; }
        public long ICDCodeSecondary { get; set; }


        //public string? AdditionalCPT { get; set; } 
        public Wound? wound { get; set; } 
        public Therapy? Therapy { get; set; }
        public FacilityInfo? FacilityInfo { get; set; }
        public ApplicationHistory? ApplicationHistory { get; set; }
        public List<Cart>? Cart { get; set; }
        public InviteUserDetails? LoggedInUserDetails { get; set; }
        public List<OrderProductItemsRequest>? OrderProductItems { get; set; }
        public List<OrderMediaStorageRequest>? MediaStorage { get; set; }

        public IFormFileCollection? file { get; set; }
        public InsuranceVM? PrimaryInsurance { get; set; }
        public InsuranceVM? SecondaryInsurance { get; set; }

        public List<OrderDocumentRequest>? OrderDocuments { get; set; }
    }

    public class Wound
    {
        public CptCodes cptCodes { get; set; }
        public string? type { get; set; } 
        public string? woundTypeText { get; set; } 
        public string? bodyRegion { get; set; } 
        public string? bodyRegionText { get; set; }
        public string? regionGroup { get; set; } 
        public string? laterality { get; set; } 
        public string? lateralityText { get; set; }
        public string? encounterType { get; set; } 
        public string? encounterTypeText { get; set; } 
        public string? woundDuration { get; set; } 
        public string? length { get; set; } 
        public string? width { get; set; } 
        public string? depth { get; set; } 
        public string? area { get; set; } 
        public string? dateOfDiagnosis { get; set; } 
        public string? venous { get; set; } 
        public string? venousText { get; set; }
        public string? stage { get; set; } 
        public string? stageText { get; set; } 
        public string? icd10Primary { get; set; } 
        public string? icd10PrimaryText { get; set; } 
        public string? icd10Secondary { get; set; } 
        public string? icd10SecondaryText { get; set; } 
        public string? diabetesType { get; set; }
        public string? diabetesTypeText { get; set; }
        public string? complicationType { get; set; }
        public string? complicationTypeText { get; set; }
        public string? mechanism { get; set; }
        public string? mechanismText { get; set; }

    }

    public class CptCodes
    {
        public bool cpt_1 { get; set; }
        public bool cpt_2 { get; set; } 
        public bool cpt_3 { get; set; } 
        public bool cpt_4 { get; set; } 
        public bool cpt_5 { get; set; } 
        public bool cpt_6 { get; set; } 
        public bool cpt_7 { get; set; } 
        public bool cpt_8 { get; set; }
        public string? Additional { get; set; }
    }

    public class Therapy
    {
        public bool confirmConservativeTherapy { get; set; } 
        public bool confirmNpwtTherapy { get; set; } 
        public bool confirmAdjunctiveTherapy { get; set; } 
        public string? startDate { get; set; } 
        public string? endDate { get; set; } 
    }

    public class FacilityInfo
    {
        public string? placeOfService { get; set; }
        public bool medicarePartBAuthorized { get; set; } 
        public bool hospicePatientInHospice { get; set; } 
        public bool hospiceFamilyConsent { get; set; }
        public bool hospiceClinicallyNecessary { get; set; } 
        public bool medicarePartAStay { get; set; } 
        public bool postOpGlobalPeriod { get; set; } 
        public string? previousSurgeryCpt { get; set; } 
        public string? previousSurgeryDate { get; set; } 
        public string? medicareDaysInFacility { get; set; }
    }

    public class ApplicationHistory
    {
        public string? firstApplicationDate { get; set; } 
        public string? applicationNumber { get; set; } 
    }

    public class Cart
    {
        public string? productId { get; set; } 
        public string? productName { get; set; } 
        public string? qCode { get; set; } 
        public string? nationalASP { get; set; } 
        public string? manufactureName { get; set; } 
        public string discountRate { get; set; }
        public string? discountPrice { get; set; }
        public string? mueLimit { get; set; } 
        public List<ProductSize> size { get; set; }
        public string? quantity { get; set; } 
        public string? itemTotal { get; set; } 
    }

    public class  ProductSize
    {
        public string? id { get; set; } 
        public string? label { get; set; } 
        public string? area { get; set; } 
        public string? price { get; set; } 
        public string? sizeUnit { get; set; }
    }


}