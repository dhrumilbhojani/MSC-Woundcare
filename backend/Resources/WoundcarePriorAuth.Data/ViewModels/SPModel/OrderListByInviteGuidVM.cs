using Microsoft.EntityFrameworkCore;

namespace WoundcarePriorAuth.Data.ViewModels.SPModel
{
    public class OrderListByInviteGuidVM
    {
        public int TotalOrders { get; set; }
        public int PendingIVRReview { get; set; }
        public int PendingOrderReview { get; set; }
        public int CompleteOrders { get; set; }
        public int RejectedOrders { get; set; }
    }
}