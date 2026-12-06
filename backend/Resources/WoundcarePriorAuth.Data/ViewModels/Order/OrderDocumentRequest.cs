using Microsoft.AspNetCore.Http;

namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public  class OrderDocumentRequest
    {
        public string? DocumentType { get; set; } 
        public string? UploadedOn { get; set; }
        public IFormFile? File { get; set; }
    }
}