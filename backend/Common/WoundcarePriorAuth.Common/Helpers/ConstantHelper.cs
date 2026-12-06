namespace WoundcarePriorAuth.Common.Helpers
{
    public class ConstantHelper
    {
        public const string UserId = "userId";
        public const string DataNotFound = "{0} data not found";
        public const string Duplicate = "{0} {1} already present";
        public const string Invalid_Model = "invalid model request";
        public const string UsernameOrPasswordOrWhielabel = "Username or Password or Whitelabel";
        public const string ExponentAccount = "No account found. Please check your username and try again.";
        public const string Subdomain = "Subdomain";
        public const string CurrentPasswordIncorrect = "Wrong password. Try again or click Forgot password to reset it.";
        public const string PasswordRegex = "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[\\W_])\\S{8,64}$";
        public const string SuccessFullyFetch = "Data fetched successfully.";
        public const string Domain = "Domain";
        public const string AlreadyExist = "{0} already exists";
        public const string User = "User";
        public const string UserRole = "User role";
        public const string Role = "Role";
        public const string Organization = "Organization";
        public const string Facility = "Facility";
        public const string Whitelabel = "Whitelabel";
        public const string WoundType = "WoundType";
        public const string Provider = "Provider";
        public const string Save = "{0} saved successfully";
        public const string Pending = "Pending";
        public const string NotValidRequest = "The request is invalid. Please review the information and try again or contact support with the error code.";
        public const string SuccessfullValidation = "Validation successful";

        //Date Formats
        public static readonly string[] DateTimeFormats = {  "MMddyyyy", //[0]
                                                             "yyyy-MM-dd", //[1]
                                                             "MM-dd-yyyy HH:mm" //[2]
                                                           };

        public const string InvitationAlreadyAccept = "You've already accepted the invitation request.";
        public const string EmailSentSuccess = "Email sent successfully.";
        public const string UserAlreadyActive = "The user account is already activated.";
        public const string IVRStatusUpdateSuccess = "The IVR status for the order has been updated successfully.";
        public const string OrderFormUpdateSuccess = "The order form status has been updated successfully.";
        public const string Order = "Order";
        public const string IvrVerificationPending = "Order IVR verification is pending.";
        public const string OrderConfirmationPending = "Order confirmation is pending by manufacturer";
        public const string ShippingDetailUpdateSuccess = "The shipping details have been updated successfully.";
        public const string OrderProcessIsInProgress = "Order process is in progress";
        public const string CentralStandardTime = "Central Standard Time";
        public const string Documents = "Document";

        //Document Upload
        public const string ErrorNoDocumentsProvided = "Required documents were not provided. Please upload the documents to continue.";
        public const string ErrorMissingUserDetails = "Required user details are missing. Please review and provide the necessary information.";

        public const string IVRStatusNotVerified = "IVR verification is currently in progress. Please wait for the verification to complete and refresh the page or try again later.";
        public const string UnhandledError = "An unexpected error occurred. Please try again later or contact support with the error code.";

        // InviteUser API
        public const string InviteUserValidationFailed = "The user invitation could not be processed due to validation errors.";
        public const string InviteUserSuccess = "The user invitation was sent successfully.";
        public const string InviteUserFailed = "The user invitation could not be completed at this time. Please try again later.";
        public const string InviteUserUpdateValidationFailed = "InviteUserUpdate validation failed.";
        public const string InviteUserUpdateValidationSuccess = "The invitation details were updated successfully.";

        // Azure Entra operations
        public const string AzureWhitelabelUserCreationStarted = "User Azure Entra account creation is in progress for the specified whitelable.";
        public const string AzureWhitelabelUserCreated = "The user Azure Entra account creation process was completed successfully.";
        public const string AzureUserCreationStarted = "Azure Entra user creation is in progress.";
        public const string AzureUserCreated = "Azure Entra user created successfully.";
        public const string ForcePasswordResetStarted = "Force password reset started for AzureUserId={0}.";
        public const string ForcePasswordResetCompleted = "Force password reset completed for AzureUserId={0}.";
        public const string ForcePasswordResetFailed = "Force password reset failed for AzureUserId={0}. Error: {1}";

        // Email Logs
        public const string NotificationObjectNull = "The notification could not be processed due to missing information.";
        public const string TemplateNotFound = "Email template not found for TemplateName={0}.";
        public const string EmailRequestNull = "Email request is null.";
        public const string EmailFromMissing = "Email From address is missing.";
        public const string EmailToMissing = "At least one recipient email address is required.";
        public const string EmailSendStarted = "Sending email operation started for TemplateName={0}.";
        public const string EmailSendCompleted = "Email send operation completed successfully for TemplateName={0}.";
        public const string EmailSendFailed = "The Email transmission failed for TemplateName={0}. Error: {1}";
        public const string NotificationContentPrepared = "Notification content prepared for TemplateName={0}.";
        public const string TemplateFetchFailed = "Fetching email template failed for TemplateName={0}. Error: {1}";

        //WhiteLabel
        public const string MissingHttpContext = "HttpContext is not available.";
        public const string WhiteLabelHeaderMissing = "X-WhiteLabel header is missing.";
        public const string WhiteLabelHeaderInvalid = "Invalid WhiteLabel GUID format.";
        public const string WhiteLabelNotFound = "WhiteLabel details not found.";
        public const string Log_GetWhiteLabelDetails_NotFound = "WhiteLabel details not found in database.";
        public const string Log_GetRoleInvite_NotFound = "Role or Invitation details not found.";

        // UpdateInviteUser logs
        public const string Log_UpdateInviteUser_Started = "UpdateInviteUser API started.";
        public const string Log_UpdateInviteUser_UpdatingEntities = "Updating InviteUser, UserRole, and Provider entities.";
        public const string Log_UpdateInviteUser_UpdatingFacilities = "Updating user facility mappings.";
        public const string Log_UpdateInviteUser_Success = "The user invitation was updated successfully.";

        // Provider
        public const string Log_UpdateProvider_Updating = "Updating provider details.";
        public const string Log_UpdateProvider_Creating = "Creating new provider.";
        public const string Log_UpdateProvider_Success = "Provider updated/created successfully.";

        // Facility Mapping
        public const string Log_UpdateFacility_Started = "Started updating facility mappings.";
        public const string Log_UpdateFacility_Adding = "Adding new facility mappings.";
        public const string Log_UpdateFacility_Removing = "Removing outdated facility mappings.";
        public const string Log_UpdateFacility_Success = "Facility mappings updated successfully.";

        // Invite User Fetch Validation
        public const string InviteUserFetch_ValidationStart = "Invite user fetch validation started.";
        public const string InviteUserFetch_ValidationFailed = "The invitation details could not be retrieved due to validation errors.";

        public const string Facility_FetchFailed = "Failed to fetch user facility dropdowns.";

        //Invite User Status Update
        public const string InviteUserStatusUpdateFailed = "Unable to update invitation status at this time. Please contact support with the error code.";
        public const string InviteUserNotFound = "User invitation not found.";

        //Delete User
        public const string InviteUserDeleteFailed = "The user invitation could not be deleted at this time. Please contact support with the error code.";
        public const string UserDeactivationFailed = "The user account could not be deactivated at this time.Please contact support with the error code.";
        public const string DeleteEntraUserFailed = "Unable to remove the user at this time. Please contact support with the error code.";
        public const string DeleteUserSuccess = "The user has been deleted successfully.";


        //Logged In User 
        public const string DomainNotFound = "Domain not found. Please verify and try again or contact support with error code.";
        public const string UserNotFound = "The user account could not be found or the invitation has not been accepted. Please try again or contact support with error code.";
        public const string UserRoleNotFound = "The user role associated with this account could not be found.Please contact support with the error code.";
        public const string InvalidRequest = "The request is invalid. Please verify the information and try again, or contact support with error code.";

        //Field values
        public const string FieldValue = "Field value";
        public const string FieldValue_FetchFailed = "Some values could not be retrieved at this time. Please contact support with the error code.";

        //Insurance
        public const string Insurance_FetchFailed = "The insurance information could not be retrieved at this time. Please contact support with the error code.";
        public const string Insurance = "Insurance";

        //Products
        public const string Product = "Product";
        public const string Product_FetchFailed = "The product details could not be retrieved at this time.Please contact support with the error code.";
        public const string Provider_FetchFailed = "The provider details could not be retrieved at this time.Please contact support with the error code.";

        //Wound type
        public const string Woundtype_FetchFailed = "The wound type information could not be retrieved at this time.";
        public const string ICDCode_FetchFailed = "The ICD code information could not be retrieved at this time.";
        public const string ChronicUlcer_FetchFailed = "The chronic ulcer code information could not be retrieved at this time.";

        //Blob
        public const string BlobUploadFailed = "Blob upload failed";
        public const string HelpSendSuccessfully = "Request submitted successfully.";
        public const string FailedToDownloadDocument = "Failed to download documents.";
        public const string DocumentDownloadSucess = "public const string FailedToDownloadDocument = \"Failed to download documents.\";";

        // CreateOrder – Info Logs
        public const string Log_CreateOrder_Started = "CreateOrder API started.";
        public const string Log_CreateOrder_ValidationCompleted = "CreateOrder validation completed.";
        public const string Log_CreateOrder_TransactionStarted = "CreateOrder database transaction started.";
        public const string Log_CreateOrder_OrderSaved = "Order master record saved successfully.";
        public const string Log_CreateOrder_OrderItemshistorySaved = "Order product items sand history recordaved successfully.";
        public const string Log_CreateOrder_DocumentUploadStarted = "Order document upload started.";
        public const string Log_CreateOrder_DocumentUploadSkipped = "No order documents provided.";
        public const string Log_CreateOrder_FHIRStarted = "FHIR order creation started.";
        public const string Log_CreateOrder_TransactionCompleted = "CreateOrder transaction completed successfully.";
        public const string Log_CreateOrder_EmailNotificationStarted = "Admin email notification process started.";
        public const string Log_CreateOrder_EmailNotificationCompleted = "Admin email notifications sent successfully.";
        public const string Log_CreateOrder_AdminUsersFound = "CreateOrder: Admin users found for notification.";
        public const string Log_CreateOrder_NoAdminUsersFound = "CreateOrder: No admin users found for notification.";
        public const string Log_CreateOrder_Completed = "CreateOrder API completed successfully.";
        public const string Log_CreateOrderFHIR_Success = "CreateOrderFHIR completed successfully.";
        public const string Log_CreateOrderFHIR_Failed = "CreateOrderFHIR failed. Refer to previous logs for details.";

        //Upload-Document Logs
        public const string Log_UploadOrderDocuments_Started = "UploadOrderDocuments request started.";
        public const string Log_UploadOrderDocuments_InvalidRequest = "UploadOrderDocuments failed due to invalid request.";
        public const string Log_UploadOrderDocuments_NoDocuments = "UploadOrderDocuments skipped: no documents provided.";
        public const string Log_UploadOrderDocuments_OrderNotFound = "UploadOrderDocuments failed: order not found.";
        public const string Log_UploadOrderDocuments_InvalidOrderId = "UploadOrderDocuments failed: invalid order id.";
        public const string Log_UploadOrderDocuments_MissingUserDetails = "UploadOrderDocuments failed: missing logged-in user details.";
        public const string Log_UploadOrderDocuments_ValidationPassed = "UploadOrderDocuments validation passed.";
        public const string Log_UploadOrderDocuments_UploadStarted = "UploadOrderDocuments upload started.";
        public const string Log_UploadOrderDocuments_Completed = "UploadOrderDocuments completed successfully.";
        public const string Log_UploadOrderDocuments_UnhandledException = "UploadOrderDocuments failed due to unhandled exception.";

        //Order list
        public const string Log_GetOrderList_UserInviteNotFound = "User invite details not found for GetOrderList.";

        //Order Data
        public const string Log_GetOrderDetailByGuid_UnhandledException = "Unhandled exception occurred in GetOrderDetailByGuid.";
        public const string Log_GetOrderDetailByGuid_OrderNotFound = "Order not found with the given GUID.";
        public const string Log_GetOrderDetailByGuid_InvalidUser = "User does not have permission to access this order.";
        public const string Log_GetOrderDetailByGuid_InvalidWhiteLabelId = "Whitelabel Id is not valid.";

        //Update IVR Status
        public const string Log_UpdateIVRStatus_InvalidUser = "User does not have a valid role or permission to update IVR status.";
        public const string Log_UpdateIVRStatus_InvalidIVRStatus = "Provided IVR status is invalid.";
        public const string Log_UpdateIVRStatus_NoPermission = "User does not have permission to update order status.";
        public const string Log_UpdateIVRStatus_OrderNotFound = "Order not found for given GUID.";
        public const string Log_UpdateIVRStatus_OrderInProgress = "Cannot update IVR status as order is already in progress.";

        //Update Order Form Status 
        public const string Log_UpdateOrderFormStatus_InvalidUser = "User does not have a valid role or permission to update order form status.";
        public const string Log_UpdateOrderFormStatus_InvalidStatus = "Provided order form status is invalid.";
        public const string Log_UpdateOrderFormStatus_NoPermission = "User does not have permission to update order status.";
        public const string Log_UpdateOrderFormStatus_OrderNotFound = "Order not found for given GUID.";
        public const string Log_UpdateOrderFormStatus_IVRVerificationPending = "Cannot update order form status because IVR verification is pending.";

        //Update Order Shipping Details
        public const string Log_UpdateOrderShippingDetails_InvalidUser = "User does not have a valid role or permission to update shipping details.";
        public const string Log_UpdateOrderShippingDetails_NoPermission = "User does not have permission to update order shipping details.";
        public const string Log_UpdateOrderShippingDetails_OrderNotFound = "Order not found for given GUID.";
        public const string Log_UpdateOrderShippingDetails_OrderNotConfirmed = "Order form is not confirmed by manufacturer, cannot update shipping details.";

        //Document Upload
        public const string Log_GetOrderDocument_InvalidId = "Invalid Document GUID provided.";
        public const string Log_GetOrderDocument_NotFound = "Order document not found for the given GUID.";
        public const string Log_GetOrderDocument_FetchFailed = "Unable to fetch media from blob storage.";
        public const string OrderDocumentFetchFailed = "Unable to fetch media from blob storage. Please try again later or contact administration.";
        public const string OrderDocumentFetchSuccess = "Media fetched successfully.";
        public const string MediaNotFound = "Media Not Found.";

        public const string Log_CreateOrderForm_InvalidUser = "CreateOrderForm failed: Invalid or missing user context.";
        public const string Log_CreateOrderForm_OrderNotFound = "CreateOrderForm failed: Order not found.";
        public const string Log_CreateOrderForm_IVRNotVerified = "CreateOrderForm failed: IVR status not verified.";

        public const string Log_CreateOrderFHIR_InvalidRequest = "CreateOrderFHIR failed: Invalid request payload.";
        public const string Log_CreateOrderFHIR_OrderNotFound = "CreateOrderFHIR failed: Order not found.";
        public const string Log_CreateOrderFHIR_OrganizationNotFound = "CreateOrderFHIR failed: Organization not found.";
    }
}