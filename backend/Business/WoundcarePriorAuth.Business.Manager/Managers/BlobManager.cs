using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class BlobManager : IBlobManager
    {
        private readonly AzureBlobService _blobService;

        public BlobManager(AzureBlobService blobService)
        {
            _blobService = blobService;
        }

        // Single file upload
        public Task<string> UploadFileAsync(Stream stream, string blobPath)
        {
            return _blobService.UploadAsync(stream, blobPath);
        }

        // Multiple file upload
        public Task<List<string>> UploadMultipleFilesAsync(List<(Stream Stream, string BlobPath)> files)
        {
            return _blobService.UploadMultipleAsync(files);
        }

        // Download file
        public Task<Stream> DownloadFileAsync(string blobPath)
        {
            return _blobService.GetAsync(blobPath);
        }

        // Delete file
        public Task DeleteFileAsync(string blobPath)
        {
            return _blobService.DeleteAsync(blobPath);
        }

        // Generate SAS URL
        public string GetSasUrl(string blobPath, int expiryMinutes = 15, bool forceDownload = true)
        {
            return _blobService.GenerateSasUrl(blobName: blobPath, expiryMinutes: expiryMinutes, forceDownload: forceDownload);
        }

        public async Task<string> GetBlobAsBase64Async(string blobPath, int expiryMinutes = 15, bool forceDownload = true)
        {
            return await _blobService.GetBlobAsBase64Async(blobName: blobPath);
        }

        public async Task<string> CopyBlobAsync(string sourceBlobPath, string destinationBlobPath)
        {
            return await _blobService.CopyBlobAsync(sourceBlobPath, destinationBlobPath);
        }
    }
}