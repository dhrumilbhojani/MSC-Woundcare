using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Woundtype;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IWoundtypeManager
    {
        Task<APIResponse<List<WoundtypeListByWhitelabel>>> GetWoundtypeListByWhitelabelId(Guid whiteLabelId);
        Task<APIResponse<List<ICDCodeListByWoundtype>>> GetICDCodeListByWoundtype(Guid whiteLabelId, Guid woundTypeId);
        Task<APIResponse<List<ChronicUlcerCodeListByWoundtype>>> GetChronicUlcerCodeListByWoundtype(Guid whiteLabelId, Guid woundTypeId);
    }
}
