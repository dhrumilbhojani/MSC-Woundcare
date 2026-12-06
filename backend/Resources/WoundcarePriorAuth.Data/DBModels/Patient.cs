using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Patients")]
    public class Patient : BaseEntity
    {
        public Patient()
        {
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("Facility")]
        public long FacilityId { get; set; }

        [Required, StringLength(100)]
        public string? FirstName { get; set; }

        [Required, StringLength(100)]
        public string? LastName { get; set; }

        public DateOnly BirthDate { get; set; }

        public string? PatientFHIRId { get; set; }

        public bool IsDeleted { get; set; } = false;


        // Navigation Properties
        public virtual WhiteLabel? WhiteLabel { get; set; }
        public virtual Facility? Facility { get; set; }

    }
}