using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Countries")]
    public class Country : BaseEntity
    {
        public Country()
        {
            Facilities = new HashSet<Facility>();
            States = new HashSet<State>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        // Navigation Property
        public virtual ICollection<Facility> Facilities { get; set; }
        public virtual ICollection<State> States { get; set; }
    }
}