using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;

namespace WoundcarePriorAuth.DataRepository
{
    public class EmailTemplatesRepository : Repository<EmailTemplates>, IEmailTemplatesRepository
    {
        public EmailTemplatesRepository(WoundcarePriorAuthDbContext context) : base(context)
        {
        }
    }
}