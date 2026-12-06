using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;

[Route("api/[controller]/[action]")]
[ApiController]
[Authorize]
public class BlobController : ControllerBase
{
    private readonly IBlobManager _iBlobManager;

    public BlobController(IBlobManager iBlobManager)
    {
        _iBlobManager = iBlobManager;
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    [HttpPost]
    public async Task<IActionResult> Upload([FromForm] IFormFile file, [FromForm] string path)
    {
        if (file == null) return BadRequest("File is required");
        
        var url = await _iBlobManager.UploadFileAsync(file.OpenReadStream(), path);
        return Ok(new { Url = url });
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    [HttpPost]
    public async Task<IActionResult> UploadMultiple([FromForm] List<IFormFile> files, [FromForm] string folderPath)
    {
        if (files == null || !files.Any()) return BadRequest("No files provided");

        var fileStreams = files.Select(f =>
            (f.OpenReadStream(), $"{folderPath}/{f.FileName}")
        ).ToList();

        var urls = await _iBlobManager.UploadMultipleFilesAsync(fileStreams);
        return Ok(new { Urls = urls });
    }

    [HttpGet]
    public async Task<IActionResult> Download([FromQuery] string blobPath)
    {
        var stream = await _iBlobManager.DownloadFileAsync(blobPath);
        var fileName = System.IO.Path.GetFileName(blobPath);
        return File(stream, "application/octet-stream", fileName);
    }

    [HttpDelete]
    public async Task<IActionResult> Delete([FromQuery] string blobPath)
    {
        await _iBlobManager.DeleteFileAsync(blobPath);
        return NoContent();
    }

    [HttpGet]
    public IActionResult GetSas([FromQuery] string blobPath)
    {
        var sasUrl = _iBlobManager.GetSasUrl(blobPath);
        return Ok(new { SasUrl = sasUrl });
    }

    [HttpGet]
    public async Task<IActionResult> GetBase64String([FromQuery] string sasurl)
    {
        var bytes = _iBlobManager.GetBlobAsBase64Async(sasurl, forceDownload: false);
        return Ok(new { bytes });
    }
}