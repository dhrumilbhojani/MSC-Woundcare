namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class AcceptUserInvitationRequest
    {
        public Guid UserInvitationId { get; set; }
        public Guid LoginUserId { get; set; }
    }
}