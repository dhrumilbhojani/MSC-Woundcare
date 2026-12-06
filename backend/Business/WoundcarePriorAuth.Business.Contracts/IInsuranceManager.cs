using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Insurance;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IInsuranceManager
    {
        Task<APIResponse<List<InsuranceListByWhitelabel>>> GetInsuranceListByWhitelabelId(Guid whiteLabelId);
    }
}
