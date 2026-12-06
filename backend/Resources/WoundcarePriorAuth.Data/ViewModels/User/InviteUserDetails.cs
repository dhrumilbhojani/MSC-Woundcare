namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class InviteUserDetails
    {
        public string? RoleName { get; set; }
        public Guid? UserInviteGuid { get; set; }
        public Guid? WhitelabelGuid { get; set; }
        public string? WhitelabelName { get; set; }
        public long? RoleId { get; set; }
        public long? WhiteLabelId { get; set; }
        public string? InviteUserFirstName { get; set; }
        public string? InviteUserLastName { get; set; }
        public string? WhitelabelLogoUrl { get; set; }
        public string? SenderEmail { get; set; }
        public string? LoggedInUserEmail { get; set; }
    }
}