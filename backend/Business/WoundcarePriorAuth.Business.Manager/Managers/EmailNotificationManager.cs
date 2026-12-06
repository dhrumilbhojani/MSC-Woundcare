using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Model;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class EmailNotificationManager : IEmailNotificationManager
    {
        private readonly AzureCommunicationEmailService _azureCommEmailService;

        public EmailNotificationManager(AzureCommunicationEmailService azureCommEmailService)
        {
            _azureCommEmailService = azureCommEmailService;
        }

        public async Task<AzureCommEmailResponse> SendTestEmail()
        {
            AzureCommEmailRequest request = new AzureCommEmailRequest()
            {
                To = new List<string> { "bhavin.mistry@triveniglobalsoft.com" }
                , Subject = "MSC Wound Care - Test Email"
                , HtmlBody = @"<html>
									<body>
										<h1>
											 <br/>
					 							<br/>
											Hi {{first_name}},<br/>
											<br/>
											You’ve been invited to join the MSC Wound Care Platform — the smarter, faster way to manage wound care orders, eligibility, and getting approvals with confidence.<br/>
											<br/>
											With the portal, you’ll get:<br/>
											- Quick access to place orders<br/>
											- Submit IVRs and Order forms required by manufacturers<br/>
											- Intelligent automation that reduces denials and boosts efficiency<br/>
											<br/>
											Activate your account to get started!<br/>
											<br/>
											Need help? Reach us at support@mscwoundcare.com.<br/>
											<br/>
											Thank you,<br/>
											MSC Executive Team
										</h1>
									</body>
								</html>"
            };

			request.HtmlBody = request.HtmlBody.Replace("{{first_name}}", "Bhavin Mistry");

            AzureCommEmailResponse response = await _azureCommEmailService.SendEmail(request);
            return response;
        }
    }
}