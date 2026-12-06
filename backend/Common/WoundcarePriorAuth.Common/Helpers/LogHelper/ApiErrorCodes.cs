namespace WoundcarePriorAuth.Common.Helpers.LogHelper
{
    public static class ApiErrorCodes
    {
        public const string UnhandledException = "E500";
        public static class InviteUser
        {
            public const string WhiteLabelNotFound = "E101";
            public const string UserAlreadyExists = "E102";
            public const string RoleNotFound = "E103";
            public const string OrganizationNotFound = "E104";
            public const string UserNotFound = "E105";
            public const string UserRoleNotFound = "E106";
        }

        public static class InviteUserUpdate
        {
            public const string WhiteLabelNotFound = "E107";
            public const string InviteUserNotFound = "E108";
            public const string UserRoleNotFound = "E109";
            public const string RoleNotFound = "E110";
            public const string OrganizationNotFound = "E111";
            public const string NotValidRequestFound = "E112";
        }

        public static class UserInvitationList
        {
            public const string WhiteLabelNotFound = "E113";
            public const string InvalidRequest = "E309";
        }

        public static class Facility
        {
            public const string FetchFailed = "E114";
        }
        public static class InviteUserDropDownList
        {
            public const string WhiteLabelNotFound = "E115";
        }
        public static class Role
        {
            public const string FetchFailed = "E116";
        }

        public static class InviteUserStatusUpdate
        {
            public const string InviteUserNotFound = "E117";
        }

        public static class DeleteInviteUser
        {
            public const string InviteUserNotFound = "E118";
            public const string InviteUserDeleteFailed = "E119";
        }

        public static class DeactivateUserAndRemoveFromEntra
        {
            public const string DeactivationFailed = "E120";
        }

        public static class LoggedInUser
        {
            public const string DomainNotFound = "E121";
            public const string UserNotFound = "E122";
        }

        public static class RoleWiseUserMenu
        {
            public const string DomainNotFound = "E123";
            public const string UserNotFound = "E124";
            public const string UserRoleNotFound = "E125";
        }

        public static class UserOperationPermissions
        {
            public const string DomainNotFound = "E126";
            public const string UserNotFound = "E127";
            public const string UserRoleNotFound = "E128";
        }

        public static class InviteUserGrid
        {
            public const string WhiteLabelNotFound = "E129";
        }

        public static class AcceptUserInvitation
        {
            public const string InvalidRequest = "E130";
            public const string UserNotFound = "E131";
            public const string InvitationAlreadyAccepted = "E132";
        }

        public static class ResendInviteUser
        {
            public const string InvalidRequest = "E133";
            public const string WhiteLabelNotFound = "E134";
            public const string UserInvitationNotFound = "E135";
            public const string UserAlreadyActive = "E136";
            public const string UserRoleNotFound = "E137";
            public const string UserNotFound = "E138";
            public const string ResendInvitationFailed = "E139";
        }

        public static class BodyRegion
        {
            public const string InvalidRequest = "E140";
            public const string FetchFailed = "E141";
        }

        public static class FacilityByOrganization
        {
            public const string InvalidRequest = "E142";
            public const string OrganizationNotFound = "E143";
            public const string FacilityNotFound = "E144";
            public const string FetchFailed = "E145";
        }

        public static class FacilityByHealthcareProvider
        {
            public const string InvalidRequest = "E146";
            public const string ProviderNotFound = "E147";
            public const string UserInviteNotFound = "E148";
            public const string FacilityNotFound = "E149";
            public const string FetchFailed = "E150";
        }

        public static class FieldValue
        {
            public const string InvalidRequest = "E151";
            public const string WhiteLabelNotFound = "E152";
            public const string WoundTypeNotFound = "E153";
            public const string FieldValueNotFound = "E154";
            public const string FetchFailed = "E155";
        }

        public static class Insurance
        {
            public const string InvalidRequest = "E156";
            public const string WhiteLabelNotFound = "E157";
            public const string InsuranceNotFound = "E158";
            public const string FetchFailed = "E159";
        }

        public static class ProductByOrganisation
        {
            public const string InvalidRequest = "E160";
            public const string OrganisationNotFound = "E161";
            public const string ProductNotFound = "E162";
            public const string FetchFailed = "E163";
        }

        public static class ProductByProvider
        {
            public const string InvalidRequest = "E164";
            public const string ProductNotFound = "E165";
            public const string FetchFailed = "E166";
        }
        public static class ProviderByWhitelabel
        {
            public const string InvalidRequest = "E167";
            public const string WhitelabelNotFound = "E168";
            public const string FetchFailed = "E169";
        }

        public static class Woundtype
        {
            public const string InvalidRequest = "E170";
            public const string WhitelabelNotFound = "E171";
            public const string WoundtypeNotFound = "E172";
            public const string FetchFailed = "E173";
        }

        public static class ICDCodeListByWoundtype
        {
            public const string InvalidRequest = "E174";
            public const string WhitelabelNotFound = "E175";
            public const string WoundtypeNotFound = "E176";
            public const string FetchFailed = "E177";
        }

        public static class ChronicUlcerCodeListByWoundtype
        {
            public const string InvalidRequest = "E178";
            public const string WhitelabelNotFound = "E179";
            public const string WoundtypeNotFound = "E180";
            public const string FetchFailed = "E181";
        }

        public static class CreateOrderErrorCodes
        {
            public const string WhiteLabelNotFound = "E182";
            public const string ProviderNotFound = "E183";
            public const string FacilityNotFound = "E184";
            public const string OrderCreateFailed = "E185";
        }

        public static class UploadOrderDocuments
        {
            public const string InvalidRequest = "E186";
            public const string NoDocumentFound = "E187";
            public const string InvalidOrderId = "E188";
            public const string MissingUserDetails = "E189";
            public const string BlobUploadFailed = "E190";
            public const string SaveFailed = "E191";
            public const string UnhandledException = "E192";
            public const string OrderNotFound = "E193";
        }

        public static class GetOrderListErrorCodes
        {
            public const string UserInviteNotFound = "E194";
            public const string FetchFailed = "E195";
            public const string PermissionCheck = "E196";
            public const string UnhandledException = "E197";
        }

        public static class OrderDetailErrorCodes
        {
            public const string OrderNotFound = "E198";
            public const string InvalidUser = "E199";
            public const string InvalidWhiteLabelId = "E200";
            public const string UserHasNotValidPermission = "E201";
        }

        public static class IVRStatusErrorCodes
        {
            public const string InvalidUser = "E202";
            public const string InvalidStatus = "E203";
            public const string NoPermission = "E204";
            public const string OrderNotFound = "E205";
            public const string OrderInProgress = "E206";
            public const string UnhandledException = "E207";
        }

        public static class OrderFormStatusErrorCodes
        {
            public const string InvalidUser = "E208";
            public const string InvalidStatus = "E209";
            public const string NoPermission = "E210";
            public const string OrderNotFound = "E211";
            public const string IVRVerificationPending = "E212";
        }

        public static class ShippingDetailsErrorCodes
        {
            public const string InvalidUser = "E213";
            public const string NoPermission = "E214";
            public const string OrderNotFound = "E215";
            public const string OrderNotConfirmed = "E216";
        }
        public static class OrderDocument
        {
            public const string InvalidId = "E217";
            public const string NotFound = "E218";
            public const string FetchFailed = "E219";
            public const string UnhandledException = "E220";
        }

        public static class OrderFormErrorCodes
        {
            public const string InvalidUser = "E221";
            public const string IVRNotVerified = "E222";
            public const string OrderNotFound = "E223";
        }

        public static class OrderFHIRErrorCodes
        {
            public const string InvalidRequest = "E224";
            public const string OrderNotFound = "E225";
            public const string OrganizationNotFound = "E226";
            public const string OrderFHIRCreateFailed = "E227";
        }

        public static class Email
        {
            public const string NotificationObjectNull = "E301";
            public const string TemplateNotFound = "E302";
            public const string EmailRequestNull = "E303";
            public const string EmailFromMissing = "E304";
            public const string EmailToMissing = "E305";
            public const string EmailSendFailed = "E306";
            public const string PrepareNotificationContentFailed = "E307";
            public const string TemplateFetchFailed = "E308";
            public const string ToAddressNotFound = "E309";
        }

        public static class AzureEntraErrorCodes
        {
            public const string DeleteUserFailed = "E201";
        }
    }
}