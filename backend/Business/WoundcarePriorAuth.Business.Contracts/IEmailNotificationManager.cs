using WoundcarePriorAuth.Common.Model;

namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IEmailNotificationManager
    {
        Task<AzureCommEmailResponse> SendTestEmail();
    }
}