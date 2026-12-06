namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class InviteUserGridCountResponse
    {
        public int TotalUser { get; set; }
        public int PendingUser { get; set; }
        public int AcceptedUser { get; set; }
        public int InactiveUser { get; set; }
    }
}