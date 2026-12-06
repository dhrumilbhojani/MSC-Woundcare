using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using Microsoft.Extensions.Configuration;
using WoundcarePriorAuth.Data.ViewModels.KeyVault;

namespace WoundcarePriorAuth.Business.Engine
{
    public class AzureKeyVaultEngine
    {
        public async Task<KeyVaultModal> GetSecretValueFromKeyVault(IConfiguration Configuration, string environmentType)
        {
            string baseKeyVaultSecretUri = string.Empty;
            string keyVaultAppClientId = string.Empty;
            string keyVaultAppClientSecret = string.Empty;
            string keyVaultAppTenantId = string.Empty;

            baseKeyVaultSecretUri = Configuration["KeyVaultConfiguration:KeyVaultURL"] ?? "";
            keyVaultAppClientId = Configuration["KeyVaultConfiguration:ClientId"] ?? "";
            keyVaultAppClientSecret = Configuration["KeyVaultConfiguration:ClientSecret"] ?? "";
            keyVaultAppTenantId = Configuration["KeyVaultConfiguration:TenantId"] ?? "";

            var credential = new ClientSecretCredential(keyVaultAppTenantId, keyVaultAppClientId, keyVaultAppClientSecret);
            var client = new SecretClient(new Uri(baseKeyVaultSecretUri), credential);

            KeyVaultModal keys = new KeyVaultModal();

            if (environmentType.ToLower() == "staging" || environmentType.ToLower() == "production")
            {
                KeyVaultSecret secret = await client.GetSecretAsync("ConnectionStrings-WoundcareDbConnectionString");
                keys.SQLConnection = secret.Value;
                secret = await client.GetSecretAsync("AzureBlobStorage");
                keys.BlobStorageConnectionString = secret.Value;
                secret = await client.GetSecretAsync("AzureEntra-ClientSecret");
                keys.EntraClientSecret = secret.Value;
                secret = await client.GetSecretAsync("AzureEntra-ClientId");
                keys.EntraClientId = secret.Value;
                secret = await client.GetSecretAsync("AzureEntra-TenantId");
                keys.EntraTenantId = secret.Value;
                secret = await client.GetSecretAsync("AzureCommServiceConnectionString");
                keys.AzureCommServiceConnectionString = secret.Value;
                secret = await client.GetSecretAsync("FHIRTenantID");
                keys.FHIRTenantID = secret.Value;
                secret = await client.GetSecretAsync("FHIRClientId");
                keys.FHIRClientId = secret.Value;
                secret = await client.GetSecretAsync("FHIRClientSecret");
                keys.FHIRClientSecret = secret.Value;
                secret = await client.GetSecretAsync("FHIRBaseUrl");
                keys.FHIRBaseUrl = secret.Value;
            }
            else
            {
                keys.SQLConnection = Configuration["ConnectionStrings:DefaultConnection"] ?? string.Empty;
                keys.BlobStorageConnectionString = Configuration["AzureBlobStorageSetting:BlobStorageConnectionString"] ?? string.Empty;
                keys.EntraClientSecret = Configuration["AzureEntra:ClientSecret"] ?? string.Empty;
                keys.EntraClientId = Configuration["AzureEntra:ClientId"] ?? string.Empty;
                keys.EntraTenantId = Configuration["AzureEntra:TenantId"] ?? string.Empty;
                keys.FHIRTenantID = Configuration["AzureFHIR:FHIRTenantID"] ?? string.Empty;
                keys.FHIRClientId = Configuration["AzureFHIR:FHIRClientId"] ?? string.Empty;
                keys.FHIRClientSecret = Configuration["AzureFHIR:FHIRClientSecret"] ?? string.Empty;
                keys.FHIRBaseUrl = Configuration["AzureFHIR:FHIRBaseUrl"] ?? string.Empty;
            }

            return keys;
        }
    }
}
