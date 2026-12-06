using WoundcarePriorAuth.Data.ViewModels.Dropdown;

namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class InviteUserDetailResponse
    {
        public string? FirstName { get; set; }

        public string? LastName { get; set; }

        public string? Email { get; set; }

        public string? Phone { get; set; }

        public DropdownVM? Role { get; set; }

        public DropdownVM? Organization { get; set; }

        public List<DropdownVM>? Facilities{ get; set; }

        public string? Title { get; set; }

        public string? PhysicianNPI { get; set; }

        public string? Address { get; set; }

        public bool? IsActive { get; set; }
        public DateTime? OnBoardingDate { get; set; }
        public string? PhysicianPTAN { get; set; }
        public bool IsInvitationAccepted { get; set; }
    }
}