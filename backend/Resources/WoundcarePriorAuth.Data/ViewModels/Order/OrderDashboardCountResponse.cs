namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class OrderDashboardCountResponse
    {
        public int PendingIVRReview { get; set; }
        public int PendingOrderReview { get; set; }
        public int CompleteOrders { get; set; }
        public int TotalOrders { get; set; }
        public int RejectedOrders { get; set; }
    }
}