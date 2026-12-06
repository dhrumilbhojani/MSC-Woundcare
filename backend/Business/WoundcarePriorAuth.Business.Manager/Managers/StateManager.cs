using Microsoft.EntityFrameworkCore.ChangeTracking.Internal;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.State;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using Microsoft.EntityFrameworkCore;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class StateManager : Contracts.IStateManager
    {
        private readonly IStateRepository _iStateRepository;

        public StateManager(IStateRepository iStateRepository)
        {
            _iStateRepository = iStateRepository;
        }

        public async Task<APIResponse<GenericGridVM<StateList>>> GetStateList(PagingInfoVM request)
        {
            GenericGridVM<StateList> stateList = await _iStateRepository.GetStateList(request);

            return new APIResponse<GenericGridVM<StateList>>(HttpStatusCode.OK, APIStatus.Success, stateList, null!, null!);
        }

        public async Task<APIResponse<List<StateListByCountryId>>> GetStateListByCountryId(long id)
        {
            var stateListByCountryId = await _iStateRepository.All().Where(x => x.CountryId == id && x.IsDeleted != true).ToListAsync();

            List<StateListByCountryId> objStateListByCountryId = stateListByCountryId.Select(c => new StateListByCountryId
            {
                Id = c.Id,
                Name = c.Name
            }
            ).ToList();

            return new APIResponse<List<StateListByCountryId>>(HttpStatusCode.OK, APIStatus.Success, objStateListByCountryId, null!, null!);
        }
    }
}
