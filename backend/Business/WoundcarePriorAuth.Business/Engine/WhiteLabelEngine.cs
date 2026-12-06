using Microsoft.EntityFrameworkCore;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;

namespace WoundcarePriorAuth.Business.Engine
{
    public class WhiteLabelEngine
    {
        private readonly IWhiteLabelRepository _iWhiteLabelRepo;
        private readonly IUserInvitationRepository _iUserInvitationRepo;

        public WhiteLabelEngine(IWhiteLabelRepository iWhiteLabelRepo, IUserInvitationRepository iUserInvitationRepo)
        {
            _iWhiteLabelRepo = iWhiteLabelRepo;
            _iUserInvitationRepo = iUserInvitationRepo;
        }

        // Checks whether a WhiteLabel exists and is active.
        public async Task<bool> IsValidWhiteLabelAsync(Guid whiteLabelId)
        {
            return await _iWhiteLabelRepo.AnyAsync(x => x.UnqGUID == whiteLabelId && x.IsActive && !x.IsDeleted);
        }

        // Validates whether a user (by email) belongs to a specific WhiteLabel.
        public async Task<bool> IsUserInWhiteLabelAsync(string email, Guid whiteLabelId)
        {
            var whiteLableDetails = await _iWhiteLabelRepo.Find(x => x.UnqGUID == whiteLabelId && x.IsActive && !x.IsDeleted).FirstOrDefaultAsync();

            return await _iUserInvitationRepo.AnyAsync(x =>
                    x.Email == email && x.WhiteLabelId == whiteLableDetails.Id && !x.IsDeleted && x.IsActive == true
                );
        }

        public async Task<long> GetWhiteLabelIdByGuid(Guid? guid)
        {
            var whitelabelObj = await _iWhiteLabelRepo.FindOneAsync(x => x.UnqGUID == guid && x.IsActive && !x.IsDeleted);
            return whitelabelObj?.Id ?? 0;
        }
    }
}
