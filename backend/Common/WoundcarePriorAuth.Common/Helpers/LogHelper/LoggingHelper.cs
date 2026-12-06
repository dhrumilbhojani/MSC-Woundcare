using Serilog;
using Serilog.Context;

namespace WoundcarePriorAuth.Common.Helpers
{
    public static class LoggingHelper
    {
        /// <summary>
        /// Centralized method for logging any API/business-layer error with full context.
        /// </summary>
        public static void LogError(string errorCode, string userMessage, string apiName, Guid? userId = null, Exception? ex = null)
        {
            using (LogContext.PushProperty("ErrorCode", errorCode))
            using (LogContext.PushProperty("API", apiName))
            using (LogContext.PushProperty("UserId", userId ?? null))
            {
                if (ex != null)
                {
                    Log.Error(ex, "{API} failed with error {ErrorCode}: {Message}", apiName, errorCode, userMessage);
                }
                else
                {
                    Log.Error("{API} failed with error {ErrorCode}: {Message}", apiName, errorCode, userMessage);
                }
            }
        }

        public static void LogInfo(string message, string apiName, string? userId = null)
        {
            using (LogContext.PushProperty("API", apiName))
            using (LogContext.PushProperty("UserId", userId ?? ""))
            {
                Log.Information("API={API}, Message={Message}, UserId={UserId}",
                    apiName, message, userId);
            }
        }
    }
}