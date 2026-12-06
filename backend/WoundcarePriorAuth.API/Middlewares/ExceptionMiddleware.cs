using Serilog;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;

namespace WoundcarePriorAuth.API.Middlewares
{
    public class ExceptionMiddleware : IMiddleware
    {
        public ExceptionMiddleware(ILogger<ExceptionMiddleware> logger)
        {

        }

        public async Task InvokeAsync(HttpContext context, RequestDelegate next)
        {
            try
            {
                await next(context);
            }
            catch (Exception ex)
            {
                if (context.Response.HasStarted)
                {
                    return;
                }

                Log
               .ForContext("ErrorCode", "E500")
               .ForContext("Path", context.Request.Path.Value)
               .ForContext("Method", context.Request.Method)
               .Error(ex, "Unhandled Error. ErrorCode={ErrorCode}, Path={Path}, Method={Method}");                

                // Build error response safely
                context.Response.Clear();
                context.Response.StatusCode = StatusCodes.Status500InternalServerError;
                context.Response.ContentType = "application/json";

                var result = System.Text.Json.JsonSerializer.Serialize(new
                {
                    errorCode = ApiErrorCodes.UnhandledException,
                    message = ConstantHelper.UnhandledError
                });

                await context.Response.WriteAsync(result);
            }
        }
    }
}