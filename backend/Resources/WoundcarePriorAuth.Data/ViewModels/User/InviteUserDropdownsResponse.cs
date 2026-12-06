using WoundcarePriorAuth.Data.ViewModels.Dropdown;

namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class InviteUserDropdownsResponse
    {
        public List<OrganizationFacilityMappingVM>? Organizations { get; set; }
        public List<DropdownVM>? Roles { get; set; }
    }
}