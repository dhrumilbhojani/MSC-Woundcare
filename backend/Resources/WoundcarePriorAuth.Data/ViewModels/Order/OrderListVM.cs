namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderListVM
    {
        public int RowNumber { get; set; }
        public long Id { get; set; }

        public string? PatientName { get; set; }

        public Guid UnqGUID {  get; set; }

        public string? Provider { get; set; }

        public string? Product { get; set; }

        public string? IVRStatus { get; set; }

        public string? OrderStatus { get; set; }

        public decimal? TotalVal { get; set; }

        public DateTime? OrderDate { get; set; }

        public string? OrderId { get; set; }

        public bool? HasOrderFormPdf { get; set; }
        public bool? CanReorder { get; set; }
        public Guid? EpisodeId { get; set; }
        public bool? IsReorder { get; set; }
    }
}