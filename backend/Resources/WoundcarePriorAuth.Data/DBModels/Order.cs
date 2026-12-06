using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("Orders")]
    public class Order : BaseEntity
    {
        public Order()
        {
            OrderHistoryManagements = new HashSet<OrderHistoryManagement>();
            //RoleAccessRights = new HashSet<RoleAccessRight>();
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("WhiteLabel")]
        public long WhiteLabelId { get; set; }

        [ForeignKey("Provider")]
        public long ProviderId {  get; set; }

        [ForeignKey("Facility")]
        public long FacilityId { get; set; }

        public Guid? EpisodeId { get; set; }

        [Required]
        [StringLength(50)]
        public string PatientFirstName { get; set; }

        [Required]
        [StringLength(50)]
        public string PatientLastName { get; set; }

        public DateOnly PatientDOB { get; set; }

        public string? PatientGender { get; set; }

        public DateTime? ServiceDate { get; set; }

        [StringLength(100)]
        public string? OrderStatus { get; set; }

        [StringLength(100)]
        public string? IVRStatus { get; set; }

        [StringLength(100)]
        public string? ShippingCarrier { get; set; }

        [StringLength(100)]
        public string? TrackingNumber { get; set; }

        [StringLength(100)]
        public string? ShippingSpeed { get; set; }

        public string? ShippingAddress { get; set; }

        public bool ProviderNotification { get; set; }

        public string? EmailComments { get; set; }
        public string? OrderId { get; set; }
        public DateOnly? DeliveryDate { get; set; }
        public bool? IsReorder { get; set; }
        public DateTime? OrderDate { get; set; }
        public bool IsDeleted { get; set; }
        public string? serviceFHIRId { get; set; }

        public virtual WhiteLabel WhiteLabel { get; set; }
        public virtual Provider Provider { get; set; }
        public virtual Facility Facility { get; set; }
        public virtual ICollection<OrderHistoryManagement>? OrderHistoryManagements { get; set; }

        //public virtual ICollection<RoleAccessRight> RoleAccessRights { get; set; }

    }
}