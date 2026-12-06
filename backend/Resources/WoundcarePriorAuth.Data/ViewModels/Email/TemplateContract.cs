using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace WoundcarePriorAuth.Data.ViewModels.Email
{
    public class TemplateContract
    {
        public long TemplateId { get; set; }
        public string? TemplateName { get; set; }
        public string? TemplateContent { get; set; }
        public string? Subject { get; set; }
        public byte? TemplateStatus { get; set; }
        public long? UserId { get; set; }
        public byte TemplateType { get; set; }
        public byte NotificationType { get; set; }
        public string? FromEmail { get; set; }
        public string? CC { get; set; }
        public string? BCC { get; set; }
        public string? DefaultContent { get; set; }
        public string? DraftContent { get; set; }
        public List<TemplateTagDetailVM>? TemplateTags { get; set; }
    }
}
