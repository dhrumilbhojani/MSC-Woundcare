using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class UploadOrderRequest
    {
        public long? OrderId { get; set; }
        public Guid? UnqGuid { get; set; }
        public Guid? FacilityId { get; set; }
        public Guid? ProviderId { get; set; }
        public InviteUserDetails? LoggedInUserDetails { get; set; }
        public List<OrderDocumentRequest>? OrderDocuments { get; set; }
    }
}