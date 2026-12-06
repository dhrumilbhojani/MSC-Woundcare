using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    public class EmailTemplates
    {
        public EmailTemplates()
        {
            TemplateTagDetails = new HashSet<TemplateTagDetails>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [MaxLength(100)]
        public string? TemplateName { get; set; }

        public string? TemplateContent { get; set; }

        [MaxLength(1000)]
        public string? Subject { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; } = false;

        public virtual ICollection<TemplateTagDetails> TemplateTagDetails { get; set; }

    }
}