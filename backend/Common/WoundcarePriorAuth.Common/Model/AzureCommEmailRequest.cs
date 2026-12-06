namespace WoundcarePriorAuth.Common.Model
{
    public class AzureCommEmailRequest
    {
        public List<string> To { get; set; } = new();
        public string FromEmail { get; set; } = string.Empty;
        public List<string>? Cc { get; set; } = new();
        public List<string>? Bcc { get; set; } = new();
        public List<string>? ReplyTo { get; set; } = new();
        public string? Subject { get; set; }
        public string HtmlBody { get; set; } = string.Empty;
        public List<ACEmailAttachment>? Attachments { get; set; }
    }

    public class ACEmailAttachment
    {
        public string? FileName { get; set; }
        public string? ContentType { get; set; }
        public byte[]? ContentBytes { get; set; }
    }
}
