using Microsoft.Graph;

namespace WoundcarePriorAuth.Common.Services
{
    public interface IAzureEntraService
    {
        GraphServiceClient GetClientCredentialProvider();
    }
}