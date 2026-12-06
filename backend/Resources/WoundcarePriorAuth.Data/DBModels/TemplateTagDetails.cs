using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    public class TemplateTagDetails
    {
        public TemplateTagDetails()
        {
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [ForeignKey("EmailTemplates")]
        public long TemplateId { get; set; }

        [ForeignKey("TemplateTags")]
        public long TemplateTagId { get; set; }

        public virtual EmailTemplates? EmailTemplates { get; set; }
        public virtual TemplateTags? TemplateTags { get; set; }
    }
}