using System.Security.Claims;
using WoundcarePriorAuth.API.Attributes;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Helpers;

namespace WoundcarePriorAuth.API.Middlewares
{
    public class WhiteLabelMiddleware
    {
        private readonly RequestDelegate _next;

        public WhiteLabelMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(
            HttpContext context,
            WhiteLabelEngine whiteLabelValidationEngine)
        {

            var endpoint = context.GetEndpoint();
            if (endpoint?.Metadata.GetMetadata<SkipWhiteLabelValidationAttribute>() != null)
            {
                // 5. All good → continue
                await _next(context);
                return;
            }

            // 1. Read Whitelabel header
            if (!context.Request.Headers.TryGetValue("X-WhiteLabel", out var whiteLabelString))
            {
                context.Response.StatusCode = 400;
                await context.Response.WriteAsync(MessageConstantHelper.WhiteLabelHeaderMissing);
                return;
            }

            // Convert string → Guid
            if (!Guid.TryParse(whiteLabelString!, out Guid whiteLabelId))
            {
                context.Response.StatusCode = 400;
                await context.Response.WriteAsync(MessageConstantHelper.InvalidWhiteLabelIdFormat);
                return;
            }

            // 2. Validate Whitelabel
            if (!await whiteLabelValidationEngine.IsValidWhiteLabelAsync(whiteLabelId!))
            {
                context.Response.StatusCode = 403;
                await context.Response.WriteAsync(MessageConstantHelper.InvalidOrInactiveWhiteLabel);
                return;
            }

            // 3. Extract email from JWT token
            var email = context.User.Claims
                .FirstOrDefault(c => c.Type == ClaimTypes.Email || c.Type == "email" || c.Type == "emails" || c.Type == "preferred_username")
                ?.Value;

            if (string.IsNullOrWhiteSpace(email))
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync(MessageConstantHelper.TokenEmailMissing);
                return; 
            }

            // 4. Validate user exists for this whitelabel
            if (!await whiteLabelValidationEngine.IsUserInWhiteLabelAsync(email, whiteLabelId!))
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync(MessageConstantHelper.UserNotAuthorizedForWhiteLabel);
                return;
            }

            // 5. All good → continue
            await _next(context);
        }
    }
}