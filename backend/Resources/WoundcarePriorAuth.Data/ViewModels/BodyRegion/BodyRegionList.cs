
namespace WoundcarePriorAuth.Data.ViewModels.BodyRegion
{
    public class BodyRegionList
    {
        public long Id { get; set; }
        public string? Region { get; set; } = "";
        public string? RegionGroup { get; set; } = "";
        public bool IsMidline { get; set; }
        public Guid UnqGUID { get; set; }
    }
}
