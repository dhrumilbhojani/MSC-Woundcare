using System.ComponentModel.DataAnnotations;
using System.Net;
using System.Reflection;
using System.Text.RegularExpressions;
using WoundcarePriorAuth.Common.Model;

namespace WoundcarePriorAuth.Common.Helpers
{
    public static class Helpers
    {
        public static APIResponse<T> NotFound<T>(string entityName)
        {
            return new APIResponse<T>(HttpStatusCode.NotFound, APIStatus.NotFound, default!, string.Format(ConstantHelper.DataNotFound, entityName), null!);
        }

        public static APIResponse<T> Duplicate<T>(string name, string entityName)
        {
            return new APIResponse<T>(HttpStatusCode.OK, APIStatus.Failure, default!, string.Format(ConstantHelper.Duplicate, name, entityName), null!);
        }

        public static APIResponse<T> Success<T>(T data, string? message = null, string? title = null)
        {
            return new APIResponse<T>(HttpStatusCode.OK, APIStatus.Success, data, message!, title!);
        }

        public static APIResponse<T> InternalError<T>(string message)
        {
            return new APIResponse<T>(HttpStatusCode.InternalServerError, APIStatus.Failure, default!, message, null!);
        }

        public static APIResponse<T> InvalidModel<T>()
        {
            return new APIResponse<T>(HttpStatusCode.BadRequest, APIStatus.Failure, default!, ConstantHelper.Invalid_Model, null!);
        }
        public static APIResponse<T> Failure<T>(string message = "")
        {
            return new APIResponse<T>(HttpStatusCode.OK, APIStatus.Failure, default!, message, null!);
        }

        public static string GenerateRandomPassword()
        {
            string randomPwd = string.Empty;
            bool isRandomPassValid = false;
            //at least 8 to 64 characters, lowercase, uppercase, numbers, and symbols.
            const string PassPattern = ConstantHelper.PasswordRegex;
            while (!isRandomPassValid)
            {
                randomPwd = GeneratePassword(10);
                if (Regex.IsMatch(randomPwd.Trim(), PassPattern))
                {
                    isRandomPassValid = true;
                }
            }
            return randomPwd;
        }
        internal static string GeneratePassword(int size)
        {
            Random random = new Random();
            string input = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz1234567890+-/=!@#$%^&*()";
            var chars = Enumerable.Range(0, size)
                                   .Select(x => input[random.Next(0, input.Length)]);
            return new string(chars.ToArray());
        }

        public static string GetDisplayName(this Enum  enumValue)
        {
            string? displayName;
            displayName = enumValue.GetType().GetMember(enumValue.ToString()).FirstOrDefault()!.GetCustomAttribute<DisplayAttribute>()?.GetName();
            if (String.IsNullOrEmpty(displayName))
            {
                displayName = enumValue.ToString();
            }
            return displayName;
        }
    }
}