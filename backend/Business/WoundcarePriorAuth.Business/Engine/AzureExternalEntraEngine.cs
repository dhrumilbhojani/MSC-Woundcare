using Microsoft.Graph;
using Microsoft.Graph.Models;
using Microsoft.Identity.Client;
using RestSharp;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Common.Services;
using Method = RestSharp.Method;

namespace WoundcarePriorAuth.Business.Engine
{
    public class AzureExternalEntraEngine
    {
        private readonly IAzureEntraService _azureEntraService;
        private readonly AzureEntraIdentitySettings _azureEntraIdentitySettings;

        public AzureExternalEntraEngine(IAzureEntraService azureEntraService, AzureEntraIdentitySettings azureEntraIdentitySettings)
        {
            _azureEntraService = azureEntraService;
            _azureEntraIdentitySettings = azureEntraIdentitySettings;
        }

        public async Task<AzureEntraUserResponse> AddUserAzureEntra(AzureEntraUserAddRequest request)
        {
            LoggingHelper.LogInfo($"Starting AddUserAzureEntra operation", nameof(AddUserAzureEntra));

            GraphServiceClient graphClient = _azureEntraService.GetClientCredentialProvider();
            User userOnAzure = await GetUserByEmail(request.Email);

            string password = string.Empty;
            try
            {
                if (userOnAzure?.AccountEnabled == false)
                {
                    password = Helpers.GenerateRandomPassword();
                    userOnAzure.PasswordProfile = new PasswordProfile
                    {
                        ForceChangePasswordNextSignIn = true,
                        Password = password
                    };

                    var result = await graphClient.Users[userOnAzure.Id].PatchAsync(userOnAzure);
                }

                if (userOnAzure == null)
                {
                    LoggingHelper.LogInfo(ConstantHelper.AzureUserCreationStarted, nameof(AddUserAzureEntra));
                    password = request.Password!;
                    if (string.IsNullOrEmpty(password))
                    {
                        password = Helpers.GenerateRandomPassword();
                    }

                    var user = new User
                    {
                        AccountEnabled = true,
                        DisplayName = string.Format("{0} {1}", request.FirstName?.Trim(), request.LastName),
                        GivenName = request.FirstName?.Trim(),
                        Surname = request.LastName,
                        Mail = request.Email?.Trim(),
                        Identities = new List<ObjectIdentity>
                    {
                        new ObjectIdentity
                        {
                            SignInType = "emailAddress",
                            IssuerAssignedId = request.Email?.Trim(),
                            Issuer = _azureEntraIdentitySettings.TenantId
                        }
                    },
                        PasswordProfile = new PasswordProfile
                        {
                            ForceChangePasswordNextSignIn = true,
                            Password = password
                        }
                    };

                    userOnAzure = await graphClient.Users.PostAsync(user);
                    await ForcePasswordReset(userOnAzure!.Id!);
                    LoggingHelper.LogInfo(ConstantHelper.AzureUserCreated, nameof(AddUserAzureEntra));
                }
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, ex.Message, nameof(AddUserAzureEntra), null, ex);
            }

            return new AzureEntraUserResponse
            {
                UserAzureId = userOnAzure.Id,
                Password = password,
            };
        }

        public async Task ForcePasswordReset(string azureUserId)
        {
            LoggingHelper.LogInfo(string.Format(ConstantHelper.ForcePasswordResetStarted, azureUserId), nameof(ForcePasswordReset));

            // Tenant info
            string tenantId = _azureEntraIdentitySettings.TenantId!; // YOUR_TENAT_ID
            string clientId = _azureEntraIdentitySettings.ClientId!; // YOUR_APPLICAITON_CLIENT_ID OF YOUR API [Microsoft Entra ID → App registrations → YOUR API APP]
            string clientSecret = _azureEntraIdentitySettings.ClientSecret!; // YOUR_APPLICAITON_CLIENT_SECRET OF YOUR API [Microsoft Entra ID → App registrations → YOUR API APP]

            // Microsoft Graph API scope for app permissions
            string[] scopes = new[] { "https://graph.microsoft.com/.default" };

            var confidentialClient = ConfidentialClientApplicationBuilder.Create(clientId)
                    .WithClientSecret(clientSecret)
                    .WithAuthority($"https://login.microsoftonline.com/{tenantId}")
                    .Build();

            var token = await confidentialClient
                    .AcquireTokenForClient(scopes)
                    .ExecuteAsync();

            try
            {
                var options = new RestClientOptions("https://graph.microsoft.com")
                {
                    Timeout = TimeSpan.FromMinutes(-1),
                };
                var client = new RestClient(options);
                var request = new RestRequest("/v1.0/users/" + azureUserId, Method.Patch);
                request.AddHeader("Content-Type", "application/json");
                request.AddHeader("Authorization", $"Bearer {token.AccessToken}");
                var body = @"{ ""passwordProfile"": { ""forceChangePasswordNextSignIn"": true } }";

                request.AddStringBody(body, DataFormat.Json);
                RestResponse response = await client.ExecuteAsync(request);

                var responseData = response.Content;
                LoggingHelper.LogInfo(string.Format(ConstantHelper.ForcePasswordResetCompleted, azureUserId), nameof(ForcePasswordReset));
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.UnhandledException, string.Format(ConstantHelper.ForcePasswordResetFailed, azureUserId, ex.Message), nameof(ForcePasswordReset), null, ex);
                throw ex;
            }
        }

        public async Task<User> GetUserByEmail(string email)
        {
            GraphServiceClient graphClient = _azureEntraService.GetClientCredentialProvider();

            var objUserListOnAzure = await graphClient.Users.GetAsync((request) =>
            {
                request.QueryParameters.Filter = $"Identities/any(id:id/Issuer eq '{_azureEntraIdentitySettings.TenantId}' and id/IssuerAssignedId eq '{email}')";
                request.QueryParameters.Select = ["Id", "DisplayName", "Identities", "Mail", "UserPrincipalName"];
            });

            return objUserListOnAzure.Value.FirstOrDefault();
        }

        public async Task DeleteUserAzureEntra(string azureEntraId)
        {
            try
            {
                GraphServiceClient graphClient = _azureEntraService.GetClientCredentialProvider();

                await graphClient.Users[azureEntraId].DeleteAsync();
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(ApiErrorCodes.AzureEntraErrorCodes.DeleteUserFailed, ConstantHelper.DeleteEntraUserFailed, nameof(DeleteUserAzureEntra), ex: ex);
                throw;
            }
        }

        public async Task<string> RegenerateTemporaryPassword(string userAzureId)
        {
            if (string.IsNullOrWhiteSpace(userAzureId))
            {
                throw new ArgumentException("Azure Identity Entra User ID cannot be null or empty", nameof(userAzureId));
            }

            try
            {
                GraphServiceClient graphClient = _azureEntraService.GetClientCredentialProvider();

                string newPassword = Helpers.GenerateRandomPassword();

                var updateUser = new User
                {
                    PasswordProfile = new PasswordProfile
                    {
                        Password = newPassword,
                        ForceChangePasswordNextSignIn = true
                    }
                };

                await graphClient.Users[userAzureId]
                    .PatchAsync(updateUser);

                return newPassword;
            }
            catch (Exception ex)
            {
                throw new Exception($"Unexpected error while regenerating password: {ex.Message}");
            }
        }
    }
}