using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    public class State : BaseEntity
    {
        public State()
        {
            Facilities = new HashSet<Facility>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [Required]
        [StringLength(100)]
        public string? Name { get; set; }

        [ForeignKey("Country")]
        public long CountryId { get; set; }

        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }

        // Navigation property
        public virtual Country? Country { get; set; }
        public virtual ICollection<Facility> Facilities { get; set; }
    }
}