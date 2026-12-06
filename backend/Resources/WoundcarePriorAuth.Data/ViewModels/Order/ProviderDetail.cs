namespace WoundcarePriorAuth.Data.ViewModels.Order
{
    public class ProviderDetail
    {
        public long Id { get; set; }
        public Guid UnqGUID { get; set; }
        public string? ProviderName { get; set; }
        public string? Email { get; set; }
        public string? PhysicianNPI { get; set; }
        public string? ProviderTitle { get; set; }
        public string? SalesRep { get; set; }
    }
}
