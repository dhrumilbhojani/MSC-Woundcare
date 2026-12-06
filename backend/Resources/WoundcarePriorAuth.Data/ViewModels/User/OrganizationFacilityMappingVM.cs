using WoundcarePriorAuth.Data.ViewModels.Dropdown;

namespace WoundcarePriorAuth.Data.ViewModels.User
{
    public class OrganizationFacilityMappingVM
    {
        public Guid? UnqGUID { get; set; }
        public string? Name { get; set; }
        public List<DropdownVM>? Facilities { get; set; }
    }
}