namespace WoundcarePriorAuth.Business.Contracts
{
    public interface IBlobManager
    {
        Task<string> UploadFileAsync(Stream stream, string blobPath);
        Task<List<string>> UploadMultipleFilesAsync(List<(Stream Stream, string BlobPath)> files);
        Task<Stream> DownloadFileAsync(string blobPath);
        Task DeleteFileAsync(string blobPath);
        string GetSasUrl(string blobPath, int expiryMinutes = 15, bool forceDownload = true);
        Task<string> GetBlobAsBase64Async(string blobPath, int expiryMinutes = 15, bool forceDownload = true);
        Task<string> CopyBlobAsync(string sourceBlobPath, string destinationBlobPath);
    }
}