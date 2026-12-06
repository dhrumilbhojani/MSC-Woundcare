namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class LoggedInUserDetail
    {
        public string? Email { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? PhoneNumber { get; set; }    
        public string? RoleName { get; set; }
        public Guid? InviteUserGuid { get; set; }
        public long? OrganizationId { get; set; }
        public string? DomainName { get; set; }
        public Guid? WhiteLabelGuid { get; set; }
        public Guid? UserGuid { get; set; }
    }
}