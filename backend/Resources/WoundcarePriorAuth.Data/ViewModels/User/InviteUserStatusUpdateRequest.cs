namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class InviteUserStatusUpdateRequest
    {
        public Guid InviteUserId { get; set; }
        public bool IsActive { get; set; }
        public Guid LoggedInUserId { get; set; }
    }
}