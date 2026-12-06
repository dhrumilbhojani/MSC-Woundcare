using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("TemplateTags")]
    public class TemplateTags
    {
        public TemplateTags()
        {
            TemplateTagDetails = new HashSet<TemplateTagDetails>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [StringLength(100)]
        public string TagName { get; set; }

        public virtual ICollection<TemplateTagDetails> TemplateTagDetails { get; set; }
    }
}