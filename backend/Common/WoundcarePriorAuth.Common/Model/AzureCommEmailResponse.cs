namespace WoundcarePriorAuth.Common.Model
{
    public class AzureCommEmailResponse
    {
        public bool Success { get; set; }
        public string? Status { get; set; }
        public string? OperationId { get; set; }
        public string? ErrorMessage { get; set; }
    }
}