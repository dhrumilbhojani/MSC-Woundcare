using Azure.Identity;
using Microsoft.Graph;
using WoundcarePriorAuth.Common.Model;

namespace WoundcarePriorAuth.Common.Services
{
    public class AzureEntraService : IAzureEntraService
    {
        private readonly AzureEntraIdentitySettings _azureEntraIdentitySettings;

        public AzureEntraService(AzureEntraIdentitySettings azureEntraIdentitySettings)
        {
            _azureEntraIdentitySettings = azureEntraIdentitySettings;
        }

        public GraphServiceClient GetClientCredentialProvider()
        {
            ClientSecretCredential clientSecretCredential = new ClientSecretCredential(_azureEntraIdentitySettings.TenantId, _azureEntraIdentitySettings.ClientId, _azureEntraIdentitySettings.ClientSecret);

            GraphServiceClient graphClient = new GraphServiceClient(clientSecretCredential);

            return graphClient;
        }
    }
}