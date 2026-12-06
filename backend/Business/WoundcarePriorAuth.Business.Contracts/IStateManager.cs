using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.State;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IStateManager
    {
        Task<APIResponse<GenericGridVM<StateList>>> GetStateList(PagingInfoVM request);
        Task<APIResponse<List<StateListByCountryId>>> GetStateListByCountryId(long id);
    }
}
