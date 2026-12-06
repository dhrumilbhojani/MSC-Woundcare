
namespace WoundcarePriorAuth.Data.ViewModels.BodyRegion
{
    public class FieldValueDetailVM
    {
        public long Id { get; set; }
        public long? WoundTypeId { get; set; }
        public string? FieldName { get; set; } = "";
        public string? ValueDesc { get; set; } = "";
        public Guid UnqGUID { get; set; }
    }
}
