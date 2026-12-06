namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class InviteUserRequest
    {
        public Guid? InviteUserGuid { get; set; }
        public string? FirstName { get; set; }

        public string? LastName { get; set; }

        public string? Email { get; set; }

        public string? Phone { get; set; }

        public Guid? Role { get; set; }

        public Guid? OrganizationId { get; set; }

        public List<Guid>? FacilityIds { get; set; }

        public string? Title { get; set; }

        public string? PhysicianNPI { get; set; }

        public string? Address { get; set; }

        public bool? IsActive { get; set; }
        public string? DomainName { get; set; }
        public Guid? LoggedInUserGuid { get; set; }
        public string? PhysicianPTAN { get; set; }
        public bool IsInvitationAccepted { get; set; }
    }
}