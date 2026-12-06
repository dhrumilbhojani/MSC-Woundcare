using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.BodyRegion;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IBodyRegionManager
    {
        Task<APIResponse<List<BodyRegionList>>> GetBodyRegionListByWhitelabelId(Guid whiteLabelId);
    }
}