namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class WhiteLabelDetailResponse
    {
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Domain { get; set; }
        public string? MainDomain { get; set; }
        public string? TopLevelDomain { get; set; }
        public string? ReplyTo { get; set; }
        public string? LogoUrl { get; set; }
        public string? FaviconIconUrl { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public string? ErrorMessage { get; set; }
        public bool Success { get; set; }
        public string? Status { get; set; }
        public string? SenderEmail { get; set; }
        public string? CCEmailAddress { get; set; }
        public string? BCCEmailAddress { get; set; }
    }
}