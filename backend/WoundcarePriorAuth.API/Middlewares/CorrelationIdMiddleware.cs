using Serilog.Context;

namespace WoundcarePriorAuth.API.Middlewares
{
    public class CorrelationIdMiddleware : IMiddleware
    {
        private readonly ILogger<CorrelationIdMiddleware> _logger;

        public CorrelationIdMiddleware(ILogger<CorrelationIdMiddleware> logger)
        {
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context, RequestDelegate next)
        {
            var correlationId = context.TraceIdentifier ?? Guid.NewGuid().ToString();

            context.Response.Headers["X-Correlation-ID"] = correlationId;
            var path = context.Request.Path.HasValue ? context.Request.Path.Value : "";

            LogContext.PushProperty("CorrelationId", correlationId);
            using (LogContext.PushProperty("Path", context.Request.Path.Value))
            {
                _logger.LogInformation("Started request {Path} with CorrelationId {CorrelationId}",
                    context.Request.Path, correlationId);

                await next(context);

                _logger.LogInformation("Finished request {Path} with CorrelationId {CorrelationId}",
                    context.Request.Path, correlationId);
            }
        }
    }
}