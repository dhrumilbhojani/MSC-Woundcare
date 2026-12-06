namespace WoundcarePriorAuth.Data.ViewModels.SPModel
{
    public class UserInvitationListVM
    {
        public string? Email { get; set; } 
        public Guid UnqGUID { get; set; }
        public string? RoleName { get; set; } 
        public string? OrgName { get; set; } 
        public string? FullName { get; set; }
        public string? Phone { get; set; } 
        public string? Status { get; set; } 
        public int FacilityCount { get; set; }
        public string? FacilityName { get; set; }
        public DateTime? OnBoardingDate { get; set; }
    }
}