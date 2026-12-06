namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class IVRStatusRequest
    {
        public Guid? OrderId { get; set; }
        public string? IvrStatus { get; set; }
        public string? Email { get; set; }
        public string? Comment { get; set; }
        public bool? IsEmailSentToProvider { get; set; }
    }
}