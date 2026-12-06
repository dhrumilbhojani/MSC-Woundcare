
namespace WoundcarePriorAuth.Data.ViewModels.Facility
{
    public class FacilityListByOrganisation
    {
        public long Id { get; set; }
        public string? Name { get; set; } = "";
        public Guid UnqGUID { get; set; }
        public string? Address { get; set; }
        public string? PhoneNumber { get; set; }
        public string? FacilityContactEmail { get; set; }
        public string? FacilityContactName { get; set; }
    }
}
