namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class UserOperationPermissionResponse
    {
        public bool InviteUser { get; set; }
        public bool EditUser { get; set; }
        public bool ViewUser { get; set; }
        public bool ViewOrder { get; set; }
        public bool DeleteUser { get; set; }
        public bool UpdateOrderStatus { get; set; }
        public bool CreateOrder { get; set; }
        public bool ResendUserInvitation { get; set; }
        public bool Reorder { get; set; }
        public bool OrderPriceVisible { get; set; }
        public bool SubTotalPriceVisible { get; set; }
        public bool DiscountRateVisible { get; set; }
        public bool DiscountPriceVisible { get; set; }
        public bool TotalPriceVisible { get; set; }
    }
}