namespace WoundcarePriorAuth.Data.ViewModels.KeyVault
{
    public class KeyVaultModal
    {
        public string SQLConnection { get; set; } = string.Empty;
        public string BlobStorageConnectionString { get; set; } = string.Empty;
        public string EntraClientId { get; set; } = string.Empty;
        public string EntraTenantId { get; set; } = string.Empty;
        public string EntraClientSecret { get; set; } = string.Empty;
        public string AzureCommServiceConnectionString { get; set; } = string.Empty;
        public string FHIRTenantID { get;set; } = string.Empty;
        public string FHIRClientId {  get; set; } = string.Empty;
        public string FHIRClientSecret { get;set; } = string.Empty;
        public string FHIRBaseUrl { get; set; } = string.Empty;
    }
}