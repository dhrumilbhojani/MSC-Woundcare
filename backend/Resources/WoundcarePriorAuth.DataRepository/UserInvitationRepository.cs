using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class UserInvitationRepository : Repository<UserInvitation>, IUserInvitationRepository
    {
        public UserInvitationRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}