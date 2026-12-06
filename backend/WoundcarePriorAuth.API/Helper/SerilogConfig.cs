using Serilog;
using Serilog.Events;
using Serilog.Sinks.MSSqlServer;
using System.Collections.ObjectModel;

namespace WoundcarePriorAuth.API.Helper
{
    public static class SerilogConfig
    {
        public static void ConfigureLogging(WebApplicationBuilder builder, string connectionString)
        {
            var columnOptions = new ColumnOptions
            {
                AdditionalColumns = new Collection<SqlColumn>
            {
                new SqlColumn("SourceContext", System.Data.SqlDbType.NVarChar, true, 200),
                new SqlColumn("MachineName", System.Data.SqlDbType.NVarChar, true, 100),
                new SqlColumn("Environment", System.Data.SqlDbType.NVarChar, true, 50),
                new SqlColumn("CorrelationId", System.Data.SqlDbType.NVarChar, true,100),
                new SqlColumn("UserId", System.Data.SqlDbType.NVarChar, true, 100),
                new SqlColumn("ErrorCode", System.Data.SqlDbType.NVarChar,true, 50),
                new SqlColumn("Path", System.Data.SqlDbType.NVarChar, true, 500),
                new SqlColumn("Method", System.Data.SqlDbType.NVarChar,true, 10)
            }
            };

            Log.Logger = new LoggerConfiguration()

                             .MinimumLevel.Information()
                             .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
                             .MinimumLevel.Override("Microsoft.EntityFrameworkCore", LogEventLevel.Error)
                             .Enrich.FromLogContext()
                             .Enrich.WithEnvironmentName()
                             .Enrich.WithMachineName()
                             .Enrich.WithCorrelationId()
                             .WriteTo.Console()
                             .WriteTo.MSSqlServer(
                                 connectionString: connectionString,
                                 sinkOptions: new MSSqlServerSinkOptions
                                 {
                                     TableName = "ApplicationLogs",
                                     AutoCreateSqlTable = false
                                 },
                                 restrictedToMinimumLevel: Serilog.Events.LogEventLevel.Information,
                                 columnOptions: columnOptions
                             )
                             .CreateLogger();
        }
    }
}
