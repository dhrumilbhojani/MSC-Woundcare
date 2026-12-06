using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.ViewModels.BodyRegion;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IFieldValueDetailManager
    {
        Task<APIResponse<List<FieldValueDetailVM>>> GetFieldValueList(Guid whiteLabelId, Guid? woundTypeId, string fieldName);
    }
}