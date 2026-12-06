using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    public class OrderHistoryManagement : BaseEntity
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        public Guid UnqGUID { get; set; }

        [ForeignKey("Order")]
        public long OrderId { get; set; }

        public string? Comment { get; set; }

        public string? Status { get; set; }

        public bool? IsEmailSendToProvider { get; set; }

        public bool? IsEmailSendToAdmin { get; set; }

        public bool? IsActive { get; set; }

        public bool? IsDeleted { get; set; }
        public string? HistoryStatement { get; set; }

        // Navigation Property (optional but recommended)
        public Order? Order { get; set; }
    }
}