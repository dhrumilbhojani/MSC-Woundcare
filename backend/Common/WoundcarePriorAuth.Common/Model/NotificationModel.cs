namespace WoundcarePriorAuth.Common.Model
{
    public class NotificationModel
    {
        public string? TemplateName { get; set; }
        public bool? ModifySubject { get; set; } = false;
        public NotificationTags? NotificationTags { get; set; }
        public string? To { get; set; }
        public string? ReplyTo { get; set; } // if we want to append default email at few places
        public string? FromEmailAddress { get; set; }
        public string? CCEmailAddress { get; set; }
        public string? BCCEmailAddress { get; set; }
        public string? EmailBody { get; set; }
    }
}