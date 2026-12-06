namespace WoundcarePriorAuth.Common.Helpers
{
    public class MessageConstantHelper
    {
        public const string AzureCommServiceConfig_ConnectionStringMissing = "Azure Email connection string is missing.";
        public const string AzureCommServiceConfig_SenderAddressMissing = "Azure managed domain is not configured.";
        public const string AzureCommServiceConfig_ToMissing = "Email must contain at least one recipient.";
        public const string AzureCommServiceConfig_FromMissing = "Sender email address not found.Please contact support.";

        //Middleware Logs
        public const string WhiteLabelHeaderMissing = "Whitelabel header is missing.";
        public const string InvalidWhiteLabelIdFormat = "Invalid Whitelabel Id format.";
        public const string InvalidOrInactiveWhiteLabel = "Invalid or inactive Whitelabel.";
        public const string TokenEmailMissing = "Email claim is missing in authentication token.";
        public const string UserNotAuthorizedForWhiteLabel = "User is not authorized for this Whitelabel.";

        //Order
        public const string HelpSendSuccessfully = "Request submitted successfully..";
        public const string ReorderLimitReached = "The maximum number of reorders has been reached for this order. Please refresh the page or try again later.";
        public const string OrderFormAlreadyExist = "An order form has already been created for this order. Please refresh the page or try again later.";
    }
}