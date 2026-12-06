namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class DocumentDownloadResult
    {
        public bool IsSuccess { get; set; }
        public byte[]? FileBytes { get; set; }
        public string? ErrorMessage { get; set; }
    }
}