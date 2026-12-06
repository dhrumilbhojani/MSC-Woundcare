using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;
using Swashbuckle.AspNetCore.SwaggerGen;
using System.Globalization;
using WoundcarePriorAuth.API.Helper;
using WoundcarePriorAuth.API.Middlewares;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Business.Manager.Managers;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Common.Services;
using WoundcarePriorAuth.Data.Context;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.ViewModels.KeyVault;
using WoundcarePriorAuth.DataRepository;

internal class Program
{
    private static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        IConfiguration Configuration = new ConfigurationBuilder()
               .SetBasePath(Directory.GetCurrentDirectory())
               .AddJsonFile($"appsettings.json", optional: false, reloadOnChange: true)
               .AddJsonFile($"appsettings.{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development"}.json", optional: true)
               .AddCommandLine(args)
               .AddEnvironmentVariables()
               .Build();

        var culture = new CultureInfo("en-US");
        culture.NumberFormat.NumberDecimalSeparator = ".";
        CultureInfo.DefaultThreadCurrentCulture = culture;
        CultureInfo.DefaultThreadCurrentUICulture = culture;

        builder.Services.AddHttpContextAccessor();

        // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
        builder.Services.AddEndpointsApiExplorer();

        // Configure CORS(Cross-Origin Resource Sharing)
        builder.Services.AddCors(c =>
        {
            c.AddPolicy("AllowOrigin", options => options.AllowAnyOrigin());
        });

        #region AzureKeyVault
        var environment = Configuration.GetValue<string>("ASPNETCORE_ENVIRONMENT") ?? "Development";
        KeyVaultModal keys = new KeyVaultModal();
        var servicesKeyVault = new ServiceCollection();
        servicesKeyVault.AddScoped<AzureKeyVaultEngine>();
        using (var scopeKeyvault = servicesKeyVault.BuildServiceProvider().CreateScope())
        {
            var keyVaultEngine = scopeKeyvault.ServiceProvider.GetRequiredService<AzureKeyVaultEngine>();
            keys = await keyVaultEngine.GetSecretValueFromKeyVault(Configuration, environment);

        }
        #endregion

        #region Serilog configuration
        SerilogConfig.ConfigureLogging(builder, keys.SQLConnection);
        builder.Host.UseSerilog();
        builder.Services.AddTransient<CorrelationIdMiddleware>();
        builder.Services.AddTransient<ExceptionMiddleware>();
        #endregion

        // Configure DbContext with PostgreSQL
        builder.Services.AddDbContext<WoundcarePriorAuthDbContext>(options =>
                            options.UseSqlServer(keys.SQLConnection), ServiceLifetime.Scoped);
        builder.Services.AddSingleton<KeyVaultModal>(keys);

        #region Azure Entra services registration
        AzureEntraIdentitySettings ResolveAzureEntraSetting(IServiceProvider provider)
        {

            return new AzureEntraIdentitySettings()
            {
                ClientId = keys?.EntraClientId,
                TenantId = keys?.EntraTenantId,
                ClientSecret = keys?.EntraClientSecret
            };
        }
        builder.Services.AddScoped<AzureEntraIdentitySettings>(provider =>
        {
            return ResolveAzureEntraSetting(provider);
        });
        builder.Services.AddScoped<AzureExternalEntraEngine>();
        builder.Services.AddScoped<UserEngine>();
        builder.Services.AddScoped<AzureCommunicationEmailService>();
        builder.Services.AddScoped<WhiteLabelEngine>();
        builder.Services.AddScoped<IAzureEntraService, AzureEntraService>();
        #endregion

        #region Azure Blob service Implementation
        builder.Services.AddScoped<AzureBlobService>(sp =>
        {
            var config = sp.GetRequiredService<IConfiguration>();
            string connectionString = keys.BlobStorageConnectionString;
            return new AzureBlobService(connectionString, config);
        });
        #endregion

        #region FHIR service Implementation
        //builder.Services.AddSingleton<FHIRService>(sp =>
        //{
        //    string tenantId = keys.FHIRTenantID;    
        //    string clientId = keys.FHIRClientId;
        //    string clientSecret = keys.FHIRClientSecret;
        //    string baseUrl = keys.FHIRBaseUrl;
        //    return new FHIRService(tenantId,clientId,clientSecret,baseUrl);
        //});

        builder.Services.AddScoped<FHIRService>(sp =>
        {
            string tenantId = keys.FHIRTenantID;
            string clientId = keys.FHIRClientId;
            string clientSecret = keys.FHIRClientSecret;
            string baseUrl = keys.FHIRBaseUrl;

            return new FHIRService(tenantId, clientId, clientSecret, baseUrl);
        });
        #endregion

        #region Azure Communication Service
        builder.Services.AddScoped<AzureCommunicationEmailServiceModel>(iServiceProvider =>
        {
            return new AzureCommunicationEmailServiceModel()
            {
                ConnectionString = environment == "Development" ? Configuration.GetValue<string>("AzureCommServiceConfiguration:ConnectionString") : keys.AzureCommServiceConnectionString
            };
        });
        #endregion

        #region Repositories
        builder.Services.AddScoped<IWhiteLabelRepository, WhiteLabelRepository>();
        builder.Services.AddScoped<IUserRepository, UserRepository>();
        builder.Services.AddScoped<IRoleRepository, RoleRepository>();
        builder.Services.AddScoped<IStateRepository, StateRepository>();
        builder.Services.AddScoped<ICountryRepository, CountryRepository>();
        builder.Services.AddScoped<IOrganizationRepository, OrganizationRepository>();
        builder.Services.AddScoped<IUserRoleRepository, UserRoleRepository>();
        builder.Services.AddScoped<IMenuRepository, MenuRepository>();
        builder.Services.AddScoped<IRoleAccessRightRepository, RoleAccessRightRepository>();
        builder.Services.AddScoped<IOperationPermissionRepository, OperationPermissionRepository>();
        builder.Services.AddScoped<IManufacturerRepository, ManufacturerRepository>();
        builder.Services.AddScoped<IProviderRepository, ProviderRepository>();
        builder.Services.AddScoped<IFacilityRepository, FacilityRepository>();
        builder.Services.AddScoped<IUserFacilityMappingRepository, UserFacilityMappingRepository>();
        builder.Services.AddScoped<IUserInvitationRepository, UserInvitationRepository>();
        builder.Services.AddScoped<IWoundtypeRepository, WoundtypeRepository>();
        builder.Services.AddScoped<IICD10CodeRepository, ICD10CodeRepository>();
        builder.Services.AddScoped<IChronicUlcerCodeRepository, ChronicUlcerCodeRepository>();
        builder.Services.AddScoped<IWoundTypesChronicUlcerCodeMappingsRepository, WoundTypesChronicUlcerCodeMappingsRepository>();
        builder.Services.AddScoped<IWoundTypesICDCodeMappingsRepository, WoundTypesICDCodeMappingsRepository>();
        builder.Services.AddScoped<IProductRepository, ProductRepository>();
        builder.Services.AddScoped<IProductMediaStorageRepository, ProductMediaStorageRepository>();
        builder.Services.AddScoped<IProductProviderMappingRepository, ProductProviderMappingRepository>();
        builder.Services.AddScoped<IProductSizeMappingRepository, ProductSizeMappingRepository>();
        builder.Services.AddScoped<IOrgProductMappingRepository, OrgProductMappingRepository>();
        builder.Services.AddScoped<IInsuranceRepository, InsuranceRepository>();
        builder.Services.AddScoped<IFieldValueDetailsRepository, FieldValueDetailsRepository>();
        builder.Services.AddScoped<IBodyRegionRepository, BodyRegionRepository>();
        builder.Services.AddScoped<IOrderRepository, OrderRepository>();
        builder.Services.AddScoped<IOrderProductItemRepository, OrderProductItemRepository>();
        builder.Services.AddScoped<IOrderMediaStorageRepository, OrderMediaStorageRepository>();
        builder.Services.AddScoped<IEmailTemplatesRepository, EmailTemplatesRepository>();
        builder.Services.AddScoped<IOrderHistoryManagementRepository, OrderHistoryManagementRepository>();
        builder.Services.AddScoped<IPatientRepository, PatientRepository>();
        #endregion

        #region Managers
        builder.Services.AddScoped<IUserManager, UserManager>();
        builder.Services.AddScoped<IStateManager, StateManager>();
        builder.Services.AddScoped<IProductManager, ProductManager>();
        builder.Services.AddScoped<IInsuranceManager, InsuranceManager>();
        builder.Services.AddScoped<IWoundtypeManager, WoundtypeManager>();
        builder.Services.AddScoped<IBlobManager, BlobManager>();
        builder.Services.AddScoped<IFacilityManager, FacilityManager>();
        builder.Services.AddScoped<IProviderManager, ProviderManager>();
        builder.Services.AddScoped<IBodyRegionManager, BodyRegionManager>();
        builder.Services.AddScoped<IFieldValueDetailManager, FieldValueDetailManager>();
        builder.Services.AddScoped<IOrderManager, OrderManager>();
        builder.Services.AddScoped<IEmailNotificationManager, EmailNotificationManager>();
        #endregion

        #region Azure Entra Authorization and authentication
        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                var tenantId = builder.Configuration["AzureEntra:TenantGuid"];
                // Add this new config entry (GUID)

                options.Authority = $"https://{tenantId}.ciamlogin.com/{tenantId}/v2.0";

                options.Audience = keys.EntraClientId;


                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true
                };
            });

        builder.Services.AddAuthorization(options =>
        {
            // Default: every endpoint requires authentication
            options.DefaultPolicy = new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .Build();

            // Custom scope-based policy
            options.AddPolicy("api_read", policy =>
            {
                policy.RequireAuthenticatedUser();
                policy.RequireClaim("scp", "api_read");  // External Entra uses "scp"
            });
        });
        #endregion
        // Add services to the container.

        builder.Services.AddControllers();
        builder.Services.AddSwaggerGen(c =>
        {
            ConfigureSwaggerWithExternalEntra(c, keys);
            c.EnableAnnotations();
        });
        var app = builder.Build();

        // Configure the HTTP request pipeline.
        app.UseSwagger();
        app.UseSwaggerUI();

        app.UseCors(builder => builder
                        .AllowAnyHeader()
                        .AllowAnyMethod()
                        .SetIsOriginAllowed(_ => true)
                    );       

        app.UseHttpsRedirection();
        app.UseAuthentication();
        app.UseAuthorization();

        app.UseMiddleware<WhiteLabelMiddleware>();
        app.UseMiddleware<ExceptionMiddleware>();
        app.UseMiddleware<CorrelationIdMiddleware>();

        app.MapControllers();
        app.Run();
    }

    private static void ConfigureSwaggerWithExternalEntra(SwaggerGenOptions c, KeyVaultModal keys)
    {
        c.SwaggerDoc("v1", new OpenApiInfo
        {
            Title = "Woundcare Prior Auth API",
            Version = "v1"
        });

        // Bearer token (OAuth2)
        c.AddSecurityDefinition("oauth2", new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Enter your Bearer token here"
        });

        // Custom header
        c.AddSecurityDefinition("CustomHeader", new OpenApiSecurityScheme
        {
            Name = "X-WhiteLabel",
            In = ParameterLocation.Header,
            Type = SecuritySchemeType.ApiKey,
            Description = "Custom header for validation"
        });

        // Apply both globally
        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "oauth2" }
                },
                Array.Empty<string>()
            },
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "CustomHeader" }
                },
                Array.Empty<string>()
            }
        });
    }
}