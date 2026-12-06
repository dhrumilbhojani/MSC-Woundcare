using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WoundcarePriorAuth.Business.Contracts;

namespace WoundcarePriorAuth.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class EmailNotificationController : ControllerBase
    {
        private readonly IEmailNotificationManager _iEmailNotificationManager;

        public EmailNotificationController(IEmailNotificationManager iEmailNotificationManager)
        {
            _iEmailNotificationManager = iEmailNotificationManager;
        }

        [ApiExplorerSettings(IgnoreApi = true)]
        [HttpGet]
        public async Task<IActionResult> SendTestEmail()
        {
            var response = await _iEmailNotificationManager.SendTestEmail();
            return Ok(new { response });
        }
    }
}