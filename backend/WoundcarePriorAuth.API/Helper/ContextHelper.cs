using Newtonsoft.Json.Linq;
using System.IdentityModel.Tokens.Jwt;

namespace WoundcarePriorAuth.API.Helper
{
    public static class ContextHelper
    {
        public static string GetLoggedInUserEmailFromToken(HttpContext httpContext)
        {
            string userEmail = string.Empty;
            string authToken = httpContext.Request.Headers["Authorization"]!;
            if (!string.IsNullOrEmpty(authToken) && string.IsNullOrEmpty(userEmail))
            {
                authToken = authToken.Substring("Bearer ".Length);
                if (!string.IsNullOrEmpty(authToken) && authToken != "null")
                {
                    var jwtToken = new JwtSecurityToken(authToken);
                    JwtPayload tokenPayload = jwtToken.Payload;
                    if (tokenPayload != null)
                    {
                        if (tokenPayload.ContainsKey("emails")) // Check if "emails" claim exists
                        {
                            var jsonArray = JArray.Parse(tokenPayload["emails"]?.ToString()!);
                            userEmail = jsonArray[0].ToString();
                        }
                        else if (tokenPayload.ContainsKey("preferred_username")) // Check if "preferred_username" claim exists
                        {
                            userEmail = tokenPayload["preferred_username"]?.ToString()!;
                        }
                    }
                }
            }
            return userEmail;
        }
    }
}