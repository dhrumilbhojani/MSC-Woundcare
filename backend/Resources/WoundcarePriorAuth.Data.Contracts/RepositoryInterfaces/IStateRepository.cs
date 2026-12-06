using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.State;

namespace WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces
{
    public interface IStateRepository : IRepository<State>
    {
        Task<GenericGridVM<StateList>> GetStateList(PagingInfoVM request);
    }
}