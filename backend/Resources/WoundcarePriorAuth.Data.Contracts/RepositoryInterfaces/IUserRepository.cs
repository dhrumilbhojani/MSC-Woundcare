using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.SPModel;

namespace WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces
{
    public interface IUserRepository : IRepository<User>
    {
        Task<GenericGridVM<UserInvitationListVM>> UserInvitationList(PagingInfoVM request, Guid? whitelabelGuid);
    }
}