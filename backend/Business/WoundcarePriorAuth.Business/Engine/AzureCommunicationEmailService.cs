using Azure;
using Azure.Communication.Email;
using Microsoft.EntityFrameworkCore;
using System.Reflection;
using System.Text.RegularExpressions;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Email;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Business.Engine
{
    public class AzureCommunicationEmailService
    {
        private readonly AzureCommunicationEmailServiceModel _azureCommunicateEmailService;
        private readonly IEmailTemplatesRepository _emailTemplatesRepository;

        public AzureCommunicationEmailService(AzureCommunicationEmailServiceModel azureCommunicationEmailService, IEmailTemplatesRepository emailTemplatesRepository)
        {
            _emailTemplatesRepository = emailTemplatesRepository;
            _azureCommunicateEmailService = azureCommunicationEmailService ?? throw new ArgumentNullException(nameof(azureCommunicationEmailService));

            if (string.IsNullOrWhiteSpace(azureCommunicationEmailService.ConnectionString))
                throw new ArgumentException(MessageConstantHelper.AzureCommServiceConfig_ConnectionStringMissing);
        }

        public async Task SendTemplateEmail(NotificationModel notificationObj)
        {
            // Validate Input
            if (notificationObj == null)
            {
                LoggingHelper.LogError(ApiErrorCodes.Email.NotificationObjectNull, ConstantHelper.NotificationObjectNull, nameof(SendTemplateEmail));
                return;
            }

            // Fetch template
            TemplateContract template;
            try
            {
                template = await GetTemplatesByName(notificationObj);
                if (notificationObj == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.Email.TemplateNotFound, string.Format(ConstantHelper.TemplateNotFound, notificationObj.TemplateName),
                   nameof(SendTemplateEmail));
                }
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException,
                    string.Format(ConstantHelper.TemplateFetchFailed, notificationObj?.TemplateName ?? "N/A", ex.Message),
                    nameof(SendTemplateEmail), null, ex);
                return;
            }

            List<EmailTemplates> notifications = new();
            try
            {
                // Extract template tags
                List<string> templateTags = template.TemplateTags.Select(x => x.TemplateTagName).ToList();

                // Prepare email body and subject by replacing template tags
                notificationObj.EmailBody = PrepareNotificationContent(template.TemplateContent, templateTags, notificationObj.NotificationTags);
                string subject = PrepareNotificationContent(template.Subject, templateTags, notificationObj.NotificationTags);

                LoggingHelper.LogInfo(string.Format(ConstantHelper.NotificationContentPrepared, notificationObj.TemplateName), nameof(SendTemplateEmail));

                // Build email request
                AzureCommEmailRequest emailReq = new();
                emailReq.Subject = subject;
                emailReq.HtmlBody = notificationObj.EmailBody;

                // TO recipients (mandatory)
                if (!string.IsNullOrEmpty(notificationObj.To))
                {
                    var toEmails = notificationObj.To.Trim('"').Split(',').Select(e => e.Trim()).ToList();
                    emailReq.To!.AddRange(toEmails);
                }
                else
                {
                    LoggingHelper.LogError(ApiErrorCodes.Email.ToAddressNotFound,
                    string.Format(ConstantHelper.EmailToMissing, notificationObj?.TemplateName ?? "N/A"),
                    nameof(SendTemplateEmail), null);
                    return;
                }

                // CC recipients (optional)
                if (!string.IsNullOrEmpty(notificationObj.CCEmailAddress))
                {
                    var ccEmails = notificationObj.CCEmailAddress.Trim('"').Split(',').Select(e => e.Trim()).ToList();
                    emailReq.Cc!.AddRange(ccEmails);
                }

                // BCC recipients (optional)
                if (!string.IsNullOrEmpty(notificationObj.BCCEmailAddress))
                {
                    var bccEmails = notificationObj.BCCEmailAddress.Trim('"').Split(',').Select(e => e.Trim()).ToList();
                    emailReq.Bcc!.AddRange(bccEmails);
                }

                // Reply To recipients (optional)
                if (!string.IsNullOrEmpty(notificationObj.ReplyTo))
                {
                    var replyToEmails = notificationObj.ReplyTo.Trim('"').Split(',').Select(e => e.Trim()).ToList();
                    emailReq.ReplyTo!.AddRange(replyToEmails);
                }

                emailReq.FromEmail = notificationObj.FromEmailAddress;

                // Send email
                await SendEmail(emailReq);

                LoggingHelper.LogInfo(string.Format(ConstantHelper.EmailSendCompleted, notificationObj.TemplateName), nameof(SendTemplateEmail));

                return;
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, string.Format(ConstantHelper.TemplateFetchFailed, notificationObj?.TemplateName ?? "N/A", ex.Message), nameof(SendTemplateEmail), null, ex);
                return;
            }
        }

        public string PrepareNotificationContent(string templateContent, List<string> templateTags, NotificationTags notificationTags)
        {
            if (templateTags == null || templateTags.Count == 0)
                return templateContent;

            templateContent = ProcessConditionalBlocks(templateContent, notificationTags);

            foreach (string tag in templateTags)
            {
                if (string.IsNullOrEmpty(tag))
                    continue;

                var propertyInfo = notificationTags.GetType().GetProperty(tag, System.Reflection.BindingFlags.IgnoreCase | System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance);
                if (propertyInfo == null)
                    continue;

                var tagToReplace = string.Concat("{{", tag, "}}");

                var tagValue = propertyInfo.GetValue(notificationTags, null);
                if (tagValue == null)
                    continue;

                templateContent = templateContent.Replace(tagToReplace, Convert.ToString(tagValue), StringComparison.InvariantCultureIgnoreCase);
            }
            ;
            return templateContent;
        }

        private string ProcessConditionalBlocks(string template, NotificationTags notification)
        {
            // 1️⃣ Handle block style: {{#if Tag}}...{{/if}}
            var blockPattern = @"\{\{#if (.+?)\}\}([\s\S]*?)\{\{\/if\}\}";
            template = Regex.Replace(template, blockPattern, match =>
            {
                string tag = match.Groups[1].Value.Trim();
                string content = match.Groups[2].Value;

                var prop = notification.GetType().GetProperty(tag,
                    BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);

                if (prop == null) return "";
                var value = prop.GetValue(notification);

                return string.IsNullOrWhiteSpace(Convert.ToString(value)) ? "" : content;
            });

            // 2️⃣ Handle inline style: {{if Tag}}...{{/if}}
            var inlinePattern = @"\{\{#if (.+?)\}\}([\s\S]*?)\{\{\/if\}\}";
            template = Regex.Replace(template, inlinePattern, match =>
            {
                string tag = match.Groups[1].Value.Trim();
                string content = match.Groups[2].Value;

                var prop = notification.GetType().GetProperty(tag,
                    BindingFlags.IgnoreCase | BindingFlags.Public | BindingFlags.Instance);

                if (prop == null) return "";
                var value = prop.GetValue(notification);

                return string.IsNullOrWhiteSpace(Convert.ToString(value)) ? "" : content;
            });

            return template;
        }

        public async Task<TemplateContract> GetTemplatesByName(NotificationModel templateDetails)
        {
            try
            {
                TemplateContract templateList = new();
                if (templateDetails == null)
                    return templateList;

                EmailTemplates? templates = _emailTemplatesRepository.Find(x => x.TemplateName == templateDetails.TemplateName && x.IsActive
                                                                   ).Include(x => x.TemplateTagDetails).ThenInclude(x => x.TemplateTags).FirstOrDefault();

                if (templates == null)
                    return templateList;

                TemplateContract templateContract = new TemplateContract
                {
                    TemplateId = templates.Id,
                    TemplateName = templates.TemplateName,
                    TemplateContent = templates.TemplateContent,
                    Subject = templates.Subject,
                    TemplateTags = templates.TemplateTagDetails.Select(x => new TemplateTagDetailVM
                    {
                        TemplateTagName = x.TemplateTags?.TagName
                    }).ToList()
                };
                return templateContract;
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Email.TemplateFetchFailed, string.Format(ConstantHelper.TemplateFetchFailed, templateDetails?.TemplateName ?? "N/A", ex.Message), nameof(GetTemplatesByName), null, ex);
                throw;
            }
        }

        public async Task<AzureCommEmailResponse> SendEmail(AzureCommEmailRequest request)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            if (request.FromEmail == null || string.IsNullOrEmpty(request.FromEmail))
                throw new ArgumentException(MessageConstantHelper.AzureCommServiceConfig_FromMissing);

            if (request.To == null || request.To.Count == 0)
                throw new ArgumentException(MessageConstantHelper.AzureCommServiceConfig_ToMissing);

            try
            {
                EmailClient emailClient = new EmailClient(_azureCommunicateEmailService.ConnectionString);

                var recipients = new EmailRecipients(
                    to: Map(request.To),
                    cc: Map(request.Cc),
                    bcc: Map(request.Bcc)
                );

                var emailContent = new EmailContent(request.Subject)
                {
                    Html = request.HtmlBody
                };


                var message = new EmailMessage(
                    senderAddress: request.FromEmail,
                    recipients: recipients,
                    content: emailContent
                )
                {
                    // Header name is "x-priority" or "x-msmail-priority"
                    // Header value is a number from 1 to 5. 1 or 2 = High, 3 = Normal, 4 or 5 = Low
                    // Not all email clients recognize this header directly (outlook client does recognize)
                    Headers =
                    {
                        { "x-priority", "1" },
                    }
                };

                if (request.ReplyTo != null && request.ReplyTo.Any())
                {
                    foreach (var recipient in request.ReplyTo)
                    {
                        message.ReplyTo.Add(new EmailAddress(recipient));
                    }
                }

                // Attachments
                if (request.Attachments != null)
                {
                    foreach (var file in request.Attachments)
                    {
                        message.Attachments.Add(new EmailAttachment(
                            name: file.FileName,
                            contentType: file.ContentType,
                            content: BinaryData.FromBytes(file.ContentBytes)
                        ));
                    }
                }

                var emailSendOperation = await emailClient.SendAsync(
                    wait: WaitUntil.Started
                    , message
                );

                LoggingHelper.LogInfo(string.Format(ConstantHelper.EmailSendCompleted, request?.Subject, emailSendOperation?.Id), nameof(SendEmail));

                return new AzureCommEmailResponse
                {
                    Success = true,
                    Status = emailSendOperation.HasCompleted ? emailSendOperation.Value.Status.ToString() : "Queued",
                    OperationId = emailSendOperation.Id
                };
            }
            catch (RequestFailedException ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.Email.EmailSendFailed, string.Format(ConstantHelper.EmailSendFailed, request?.Subject, ex?.Message), nameof(SendEmail), null, ex);
                return new AzureCommEmailResponse
                {
                    Success = false,
                    Status = ex.ErrorCode,
                    ErrorMessage = ex.Message
                };
            }
        }

        private static List<EmailAddress>? Map(List<string>? items)
            => items?.Select(x => new EmailAddress(x)).ToList();

        public string BuildTenantLink(WhiteLabelDetailResponse whiteLabel, string relativePath, IDictionary<string, string>? queryParams = null)
        { //Add logs
            if (whiteLabel == null ||
                string.IsNullOrWhiteSpace(whiteLabel.MainDomain) ||
                string.IsNullOrWhiteSpace(whiteLabel.Domain) ||
                string.IsNullOrWhiteSpace(whiteLabel.TopLevelDomain))
            {
                throw new InvalidOperationException("WhiteLabel domain configuration is incomplete.");
            }

            var builder = new UriBuilder
            {
                Scheme = Uri.UriSchemeHttps,
                Host = $"{whiteLabel.Domain}.{whiteLabel.MainDomain}.{whiteLabel.TopLevelDomain}",
                Path = relativePath.TrimStart('/')
            };

            // Append query string if present
            if (queryParams != null && queryParams.Any())
            {
                builder.Query = string.Join("&", queryParams.Select(kvp =>
                $"{Uri.EscapeDataString(kvp.Key)}={Uri.EscapeDataString(kvp.Value)}"));
            }

            return builder.Uri.ToString();
        }
    }
}