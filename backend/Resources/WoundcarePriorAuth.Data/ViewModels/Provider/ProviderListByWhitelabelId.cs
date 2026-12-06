using Microsoft.EntityFrameworkCore;

namespace WoundcarePriorAuth.Data.ViewModels.Provider
{
    [Keyless]
    public class ProviderListByWhitelabelId
    {
        public string? Name { get; set; } = "";
        public Guid UnqGUID { get; set; }
        public string? Email { get; set; }
        public string? PhysicianNPI { get; set; }
        public string? SalesRep { get; set; }
        public string? OrgName { get; set; }
        public string? PhysicanPTAN { get; set; }
        public string? PTAN { get; set; }
        public string? TaxID { get; set; }
        public long? NPINumber { get; set; }
    }
}
