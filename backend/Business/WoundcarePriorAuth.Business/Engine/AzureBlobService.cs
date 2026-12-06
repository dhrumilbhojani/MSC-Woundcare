using Azure.Storage.Blobs;
using Azure.Storage.Sas;
using Microsoft.Extensions.Configuration;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;

namespace WoundcarePriorAuth.Business.Engine
{
    public class AzureBlobService
    {
        private readonly string _blobServiceUrl;
        private readonly string _containerName;

        public AzureBlobService(string blobServiceUrl, IConfiguration configuration)
        {
            _blobServiceUrl = blobServiceUrl;
            _containerName = configuration["AzureBlobStorageSetting:ContainerName"]
                        ?? throw new InvalidOperationException("Container name missing");
        }

        public async Task<string> UploadAsync(Stream fileStream, string fileName)
        {
            try
            {
                var serviceClient = new BlobServiceClient(_blobServiceUrl);
                var containerClient = serviceClient.GetBlobContainerClient(_containerName);
                var blobClient = containerClient.GetBlobClient(fileName);

                await blobClient.UploadAsync(fileStream, overwrite: true);

                return blobClient.Uri.ToString();
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ConstantHelper.BlobUploadFailed, nameof(UploadAsync), ex: ex);
                throw;
            }
        }

        public async Task<List<string>> UploadMultipleAsync(List<(Stream Stream, string BlobPath)> files)
        {
            // Create container client from connection string
            var serviceClient = new BlobServiceClient(_blobServiceUrl);
            var containerClient = serviceClient.GetBlobContainerClient(_containerName);

            var uploadedUrls = new List<string>();

            foreach (var (stream, blobPath) in files)
            {
                var normalizedPath = blobPath.Replace("\\", "/");

                var blobClient = containerClient.GetBlobClient(normalizedPath);
                await blobClient.UploadAsync(stream, overwrite: true);

                uploadedUrls.Add(blobClient.Uri.ToString());
            }

            return uploadedUrls;
        }

        public async Task<Stream> GetAsync(string fileName)
        {
            var serviceClient = new BlobServiceClient(_blobServiceUrl);
            var containerClient = serviceClient.GetBlobContainerClient(_containerName);
            var blobClient = containerClient.GetBlobClient(fileName);

            var memoryStream = new MemoryStream();
            await blobClient.DownloadToAsync(memoryStream);

            memoryStream.Position = 0;
            return memoryStream;
        }

        public async Task DeleteAsync(string fileName)
        {
            var blobClient = new BlobClient(new Uri($"{_blobServiceUrl}/{_containerName}/{fileName}"));
            await blobClient.DeleteIfExistsAsync();
        }

        public string GenerateSasUrl(string blobName, int expiryMinutes = 15, bool readPermission = true, bool writePermission = false, bool forceDownload = true)
        {
            // Use BlobContainerClient instead of manual Uri
            var containerClient = new BlobContainerClient(_blobServiceUrl, _containerName);
            var blobClient = containerClient.GetBlobClient(blobName);

            var sasBuilder = new BlobSasBuilder
            {
                BlobContainerName = _containerName,
                BlobName = blobName,
                Resource = "b", // "b" = blob
                StartsOn = DateTimeOffset.UtcNow,
                ExpiresOn = DateTimeOffset.UtcNow.AddMinutes(expiryMinutes),
                CacheControl = "no-cache, no-store, must-revalidate"
            };
            if (!forceDownload)
            {
                sasBuilder.ContentDisposition = "inline";
                sasBuilder.ContentType = GetContentType(blobName);
                sasBuilder.CacheControl = "public, max-age=604800";
            }

            if (readPermission && writePermission)
            {
                sasBuilder.SetPermissions(BlobSasPermissions.Read | BlobSasPermissions.Write);
            }
            else if (readPermission)
            {
                sasBuilder.SetPermissions(BlobSasPermissions.Read);
            }
            else if (writePermission)
            {
                sasBuilder.SetPermissions(BlobSasPermissions.Write);
            }

            return blobClient.GenerateSasUri(sasBuilder).ToString();
        }

        public async Task<string> GetBlobAsBase64Async(string blobName, bool includeDataPrefix = true)
        {
            var serviceClient = new BlobServiceClient(_blobServiceUrl);
            var containerClient = serviceClient.GetBlobContainerClient(_containerName);
            var blobClient = containerClient.GetBlobClient(blobName);

            using var memoryStream = new MemoryStream();
            await blobClient.DownloadToAsync(memoryStream);

            var bytes = memoryStream.ToArray();
            var base64 = Convert.ToBase64String(bytes);

            if (!includeDataPrefix)
                return base64;

            var contentType = GetContentType(blobName);
            return $"data:{contentType};base64,{base64}";
        }

        public async Task<string> CopyBlobAsync(string sourceBlobPath,string destinationBlobPath)
        {
            var serviceClient = new BlobServiceClient(_blobServiceUrl);
            var containerClient = serviceClient.GetBlobContainerClient(_containerName);

            // Normalize paths
            sourceBlobPath = sourceBlobPath.Replace("\\", "/");
            destinationBlobPath = destinationBlobPath.Replace("\\", "/");

            var sourceBlob = containerClient.GetBlobClient(sourceBlobPath);
            var destinationBlob = containerClient.GetBlobClient(destinationBlobPath);

            // Ensure source exists
            if (!await sourceBlob.ExistsAsync())
                throw new Exception($"Source blob does not exist: {sourceBlobPath}");

            // Start server-side copy
            await destinationBlob.StartCopyFromUriAsync(sourceBlob.Uri);

            return destinationBlob.Uri.ToString();
        }


    private string GetContentType(string fileName)
        {
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            return extension switch
            {
                ".png" => "image/png",
                ".jpg" => "image/jpeg",
                ".jpeg" => "image/jpeg",
                ".gif" => "image/gif",
                ".webp" => "image/webp",
                ".svg" => "image/svg+xml",
                ".pdf" => "application/pdf",
                ".txt" => "text/plain",
                _ => "application/octet-stream" // fallback
            };
        }
    }
}