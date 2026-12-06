using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WoundcarePriorAuth.Data.DBModels
{
    [Table("OrderMediaStorage")]
    public class OrderMediaStorage : BaseEntity
    {
        public OrderMediaStorage()
        {
        
        }

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public long Id { get; set; }

        [Required]
        public Guid UnqGUID { get; set; }

        [ForeignKey("Order")]
        public long OrderId { get; set; }

        [StringLength(50)]
        public string? DocumentType { get; set; }

        [StringLength(300)]
        public string? DocumentUrl { get; set; }

        [StringLength(100)]
        public string? DocumentName { get; set; }
        
        [StringLength(20)]
        public string? DocumentExtention { get; set; }

        public decimal? DocumentSize { get; set; }

        public bool IsDeleted { get; set; } = false;


        // Navigation Properties
        public virtual Order? Order { get; set; }
    }
}