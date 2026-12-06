using Microsoft.AspNetCore.Http;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderMediaStorageRequest
    {
        public long? OrderId { get; set; }

        public string? DocumentType { get; set; }
        public IFormFileCollection file { get; set; }

        public string? DocumentUrl { get; set; }

        public string? DocumentName { get; set; }

        public string? DocumentExtention { get; set; }

        public decimal? DocumentSize { get; set; }

    }
}