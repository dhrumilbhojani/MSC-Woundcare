using Hl7.Fhir.Model;
using Hl7.Fhir.Utility;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.IO.Compression;
using System.Net;
using System.Transactions;
using WoundcarePriorAuth.Business.Contracts;
using WoundcarePriorAuth.Business.Engine;
using WoundcarePriorAuth.Common.Enums;
using WoundcarePriorAuth.Common.Helpers;
using WoundcarePriorAuth.Common.Helpers.LogHelper;
using WoundcarePriorAuth.Common.Model;
using WoundcarePriorAuth.Data.Contracts.RepositoryInterfaces;
using WoundcarePriorAuth.Data.DBModels;
using WoundcarePriorAuth.Data.ViewModels.Grid;
using WoundcarePriorAuth.Data.ViewModels.Insurance;
using WoundcarePriorAuth.Data.ViewModels.Order;
using WoundcarePriorAuth.Data.ViewModels.User;

namespace WoundcarePriorAuth.Business.Manager.Managers
{
    public class OrderManager : IOrderManager
    {
        private readonly IOrderRepository _iOrderRepository;
        private readonly IOrderProductItemRepository _iOrderProductItemRepository;
        private readonly IOrderMediaStorageRepository _iOrderMediaStorageRepository;
        private readonly IBlobManager _iBlobManager;
        private readonly IWhiteLabelRepository _iWhiteLabelRepository;
        private readonly IProviderRepository _iProviderRepository;
        private readonly IFacilityRepository _iFacilityRepository;
        private readonly IProductRepository _iProductRepository;
        private readonly UserEngine _iUserEngine;
        private readonly IOperationPermissionRepository _iOperationPermissionRepository;
        private readonly IOrderHistoryManagementRepository _iOrderHistoryManagementRepository;
        private readonly IConfiguration _iConfiguration;
        private readonly IManufacturerRepository _iManufacturerRepository;
        private readonly AzureCommunicationEmailService _azureCommEmailService;
        private readonly IOrganizationRepository _iOrganizationRepository;
        private readonly IUserInvitationRepository _iUserInvitationRepository;
        private readonly FHIRService _FHIRService;
        private readonly IPatientRepository _iPatientRepository;
        private readonly IICD10CodeRepository _iICD10CodeRepository;
        private readonly IChronicUlcerCodeRepository _iChronicUlcerCodeRepository;
        private readonly IProductSizeMappingRepository _iProductSizeMappingRepository;
        private string _domain = "http://msc-woundcare/"; //Remove this

        public OrderManager(IOrderRepository iOrderRepository, IOrderProductItemRepository iOrderProductItemRepository, IOrderMediaStorageRepository iOrderMediaStorageRepository, IBlobManager blobManager, IWhiteLabelRepository whiteLabelRepository,
                IProviderRepository providerRepository, IFacilityRepository facilityRepository, IProductRepository iProductRepository, UserEngine iUserEngine, IOperationPermissionRepository operationPermissionRepository, IOrderHistoryManagementRepository iOrderHistoryManagementRepository, IConfiguration configuration, IManufacturerRepository iManufacturerRepository, AzureCommunicationEmailService azureCommEmailService, IOrganizationRepository iOrganizationRepository,
                IUserInvitationRepository iUserInvitationRepository, FHIRService fHIRService,
                IPatientRepository iPatientRepository, IICD10CodeRepository iICD10CodeRepository, IChronicUlcerCodeRepository iChronicUlcerCodeRepository, IProductSizeMappingRepository iProductSizeMappingRepository)
        {
            _iOrderRepository = iOrderRepository;
            _iOrderProductItemRepository = iOrderProductItemRepository;
            _iOrderMediaStorageRepository = iOrderMediaStorageRepository;
            _iBlobManager = blobManager;
            _iWhiteLabelRepository = whiteLabelRepository;
            _iProviderRepository = providerRepository;
            _iFacilityRepository = facilityRepository;
            _iProductRepository = iProductRepository;
            _iUserEngine = iUserEngine;
            _iOperationPermissionRepository = operationPermissionRepository;
            _iOrderHistoryManagementRepository = iOrderHistoryManagementRepository;
            _iConfiguration = configuration;
            _iManufacturerRepository = iManufacturerRepository;
            _azureCommEmailService = azureCommEmailService;
            _iOrganizationRepository = iOrganizationRepository;
            _iUserInvitationRepository = iUserInvitationRepository;
            _FHIRService = fHIRService;
            _iOrganizationRepository = iOrganizationRepository;
            _iPatientRepository = iPatientRepository;
            _iICD10CodeRepository = iICD10CodeRepository;
            _iChronicUlcerCodeRepository = iChronicUlcerCodeRepository;
            _iProductSizeMappingRepository = iProductSizeMappingRepository;
        }

        public async Task<APIResponse<String>> CreateOrder(OrderRequest request)
        {
            bool isReorder = false;
            var orderObj = new Order();
            var reorderList = new List<Order>();
            try
            {
                if (request.EpisodeId != null)
                {
                    var (orderObject, isReorderValid, reorders, message) = await ValidateAndPrepareReorderAsync(request.UnqGUID, request.EpisodeId);
                    if (!isReorderValid)
                    {
                        return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, message, null!);
                    }

                    orderObj = orderObject;
                    reorderList = reorders;
                    isReorder = true;
                }

                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid();
                if (userInviteDetail.UserInviteGuid == null || userInviteDetail.RoleId == null || userInviteDetail.UserInviteGuid == Guid.Empty)
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }
                var operationPermissions = await GetUserOperationPermissions(userInviteDetail.WhiteLabelId, userInviteDetail.RoleId);
                if (!operationPermissions.Any(x => x.OperationName == UserOperationPermissions.CreateOrder.GetDisplayName()))
                {
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_Started, nameof(CreateOrder));

                long whitelabelId = await GetWhiteLabelIdByGuid(userInviteDetail.WhitelabelGuid);
                long providerId = await GetProviderIdByGuid(request.ProviderId);
                long facilityId = await GetFacilityIdByGuid(request.FacilityId);
                if (whitelabelId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.WhiteLabelNotFound, ConstantHelper.WhiteLabelNotFound, nameof(CreateOrder), request.LoggedInUserGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Warning, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel), null!);
                }
                if (providerId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.ProviderNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Provider), nameof(CreateOrder), request.LoggedInUserGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Warning, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Provider), null!);
                }

                if (facilityId == 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.FacilityNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility), nameof(CreateOrder), request.LoggedInUserGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Warning, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility), null!);
                }
                //var validationResult = await ValidateOrderRequestAsync(request);
                //if (!validationResult.IsValid)
                //{
                //    LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.WhiteLabelNotFound, validationResult.ErrorMessage, nameof(CreateOrder), request.LoggedInUserGuid);
                //    return new APIResponse<string>(HttpStatusCode.NotFound, APIStatus.Warning, null, validationResult.ErrorMessage, null!);
                //}
                //var (whitelabelId, providerId, facilityId) = validationResult.ValidationData;

                string orderId = string.Empty;
                var provider = await _iProviderRepository.Find(x => x.UnqGUID == request.ProviderId).Include(u => u.WhiteLabel).FirstOrDefaultAsync();

                using var transactionScope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled);
                {
                    LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_TransactionStarted, nameof(CreateOrder));
                    var newOrder = await CreateOrderEntityAsync(request, whitelabelId, providerId, facilityId, isReorder);
                    LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_OrderSaved, nameof(CreateOrder));

                    request.Id = newOrder.Id;

                    // Generate and update order ID after initial save
                    orderId = isReorder ? GenerateReOrderId(reorderList[0].Id, facilityId, request.PatientFirstName, request.PatientLastName, reorderList!.Count()) : GenerateOrderId(newOrder.Id, facilityId, request.PatientFirstName, request.PatientLastName);
                    await UpdateOrderWithGeneratedIdAsync(newOrder, orderId);

                    // Process order product items
                    await ProcessOrderProductItemsAsync(request.OrderProductItems, newOrder.Id, request.LoggedInUserGuid.Value);

                    // Create order history entry
                    await CreateOrderHistoryEntryAsync(newOrder, request, provider, isReorder);

                    LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_OrderItemshistorySaved, nameof(CreateOrder));

                    // Handle document uploads if present
                    if (request.OrderDocuments?.Any() == true)
                    {
                        await ProcessOrderDocumentsAsync(request, newOrder.Id, isReorder, userInviteDetail, orderObj.Id);
                    }

                    // Integrate with FHIR system
                    string serviceFHIRId = await CreateOrderFHIR(request);
                    if (!string.IsNullOrEmpty(serviceFHIRId))
                    {
                        LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrderFHIR_Success, nameof(CreateOrder));
                    }
                    
                    // Send notifications to administrators
                    await SendOrderCreationNotificationsAsync(request, provider, newOrder, orderId, whitelabelId, isReorder);
                    transactionScope.Complete();

                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, string.Format(ConstantHelper.Save, "Order"), orderId);
                }
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(CreateOrder),
                    request?.LoggedInUserGuid,
                    ex
                );

                return new APIResponse<string>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null,
                    ConstantHelper.UnhandledError,
                    null!
                );
            }
        }

        /// <summary>
        /// Validates the order request and resolves related entity IDs
        /// </summary>
        private async Task<OrderValidationResult> ValidateOrderRequestAsync(OrderRequest orderRequest)
        {
            if (orderRequest == null)
            {
                return OrderValidationResult.Invalid("Order request cannot be null");
            }

            // Resolve entity IDs concurrently for better performance
            var whiteLabelTask = GetWhiteLabelIdByGuid(orderRequest.WhiteLabelId);
            var providerTask = GetProviderIdByGuid(orderRequest.ProviderId);
            var facilityTask = GetFacilityIdByGuid(orderRequest.FacilityId);

            await System.Threading.Tasks.Task.WhenAll(whiteLabelTask, providerTask, facilityTask);

            var whiteLabelId = await whiteLabelTask;
            var providerId = await providerTask;
            var facilityId = await facilityTask;

            // Validate required entities exist
            if (whiteLabelId == 0)
            {
                LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.WhiteLabelNotFound, ConstantHelper.WhiteLabelNotFound, nameof(CreateOrder), orderRequest.LoggedInUserGuid);
                return OrderValidationResult.Invalid(string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel));
            }

            if (providerId == 0)
            {
                LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.ProviderNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Provider), nameof(CreateOrder), orderRequest.LoggedInUserGuid);
                return OrderValidationResult.Invalid(string.Format(ConstantHelper.DataNotFound, ConstantHelper.Provider));
            }

            if (facilityId == 0)
            {
                LoggingHelper.LogError(ApiErrorCodes.CreateOrderErrorCodes.FacilityNotFound, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility), nameof(CreateOrder), orderRequest.LoggedInUserGuid);
                return OrderValidationResult.Invalid(string.Format(ConstantHelper.DataNotFound, ConstantHelper.Facility));
            }

            return OrderValidationResult.Valid((whiteLabelId, providerId, facilityId));
        }

        /// <summary>
        /// Creates the main order entity and saves it to the database
        /// </summary>
        private async Task<Order> CreateOrderEntityAsync(OrderRequest orderRequest, long whiteLabelId, long providerId, long facilityId, bool isReorder)
        {
            var order = new Order
            {
                UnqGUID = Guid.NewGuid(),
                WhiteLabelId = whiteLabelId,
                ProviderId = providerId,
                FacilityId = facilityId,
                PatientFirstName = orderRequest.PatientFirstName,
                PatientLastName = orderRequest.PatientLastName,
                PatientDOB = orderRequest.PatientDOB,
                EpisodeId = isReorder ? orderRequest.EpisodeId : Guid.NewGuid(),
                DeliveryDate = orderRequest.DeliveryDate,
                ServiceDate = orderRequest.ServiceDate,
                IVRStatus = isReorder ? IVRFormStatus.NA.GetDisplayName() : ConstantHelper.Pending,
                OrderStatus = ConstantHelper.Pending,
                OrderDate = DateTime.UtcNow,
                ShippingCarrier = orderRequest.ShippingCarrier,
                TrackingNumber = orderRequest.TrackingNumber,
                ShippingSpeed = orderRequest.ShippingSpeed,
                ShippingAddress = orderRequest.ShippingAddress,
                ProviderNotification = orderRequest.ProviderNotification,
                EmailComments = orderRequest.EmailComments,
                CreatedBy = orderRequest.LoggedInUserGuid,
                IsReorder = isReorder
            };

            _iOrderRepository.Add(order);
            await _iOrderRepository.SaveChangesAysnc();

            return order;
        }

        /// <summary>
        /// Updates the order with the generated order ID
        /// </summary>
        private async System.Threading.Tasks.Task UpdateOrderWithGeneratedIdAsync(Order order, string orderId)
        {
            order.OrderId = orderId;
            _iOrderRepository.Update(order);
            await _iOrderRepository.SaveChangesAysnc();
        }

        /// <summary>
        /// Processes and saves order product items
        /// </summary>
        private async System.Threading.Tasks.Task ProcessOrderProductItemsAsync(List<OrderProductItemsRequest>? orderProductItems, long orderId, Guid createdBy)
        {
            if (orderProductItems?.Any() != true) return;

            var orderItems = orderProductItems.Select(item => MapToOrderProductItem(item, orderId, createdBy)).ToList();

            await _iOrderProductItemRepository.AddRangeAsync(orderItems);
            await _iOrderProductItemRepository.SaveChangesAysnc();
        }

        /// <summary>
        /// Maps order product item request to entity
        /// </summary>
        private static OrderProductItem MapToOrderProductItem(OrderProductItemsRequest request, long orderId, Guid createdBy)
        {
            return new OrderProductItem
            {
                UnqGUID = Guid.NewGuid(),
                ProductId = request.ProductId,
                ProductSizeMappingId = request.ProductSizeMappingId,
                Quantity = request.Quantity,
                SizeDesc = request.SizeDesc,
                SizeUnit = request.SizeUnit,
                Price = request.Price ?? 0,
                Area = request.Area ?? 0,
                NetAmt = request.NetAmt,
                DiscountPer = request.DiscountPer,
                DiscountAmt = request.DiscountAmt,
                GrossAmt = request.GrossAmt,
                CreatedBy = createdBy,
                OrderId = orderId
            };
        }

        /// <summary>
        /// Creates order history management entry
        /// </summary>
        private async System.Threading.Tasks.Task CreateOrderHistoryEntryAsync(Order order, OrderRequest orderRequest, Provider provider, bool isReorder)
        {
            var orderHistory = new OrderHistoryManagement
            {
                UnqGUID = Guid.NewGuid(),
                Comment = orderRequest.EmailComments,
                IsEmailSendToAdmin = false,
                Status = IVRFormStatus.Pending.GetDisplayName(),
                OrderId = order.Id,
                CreatedBy = orderRequest.LoggedInUserGuid,
                CreatedOn = DateTime.UtcNow,
                HistoryStatement = isReorder ? $"{string.Concat(provider?.FirstName, " ", provider?.LastName)} has submitted Order Form." : $"Order created - {string.Concat(provider?.FirstName, " ", provider?.LastName)} submitted IVR Form.",
                IsActive = true,
                IsDeleted = false,
                IsEmailSendToProvider = false
            };

            _iOrderHistoryManagementRepository.Add(orderHistory);
            await _iOrderHistoryManagementRepository.SaveChangesAysnc();
        }

        /// <summary>
        /// Processes order document uploads
        /// </summary>
        private async System.Threading.Tasks.Task ProcessOrderDocumentsAsync(OrderRequest orderRequest, long orderId, bool isReorder, InviteUserDetails inviteUserDet, long previousOrderId)
        {
            LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_DocumentUploadStarted, nameof(CreateOrder));
            if (!isReorder)
            {
                var uploadRequest = new UploadOrderRequest
                {
                    OrderId = orderId,
                    FacilityId = orderRequest.FacilityId,
                    ProviderId = orderRequest.ProviderId,
                    LoggedInUserDetails = orderRequest.LoggedInUserDetails,
                    OrderDocuments = orderRequest.OrderDocuments
                };

                await UploadOrderDocuments(uploadRequest);
            }
            else if (isReorder)
            {
                UploadOrderRequest reorderUploadRequest = new UploadOrderRequest()
                {
                    OrderId = orderId,
                    FacilityId = orderRequest.FacilityId,
                    ProviderId = orderRequest.ProviderId,
                    LoggedInUserDetails = inviteUserDet,
                    OrderDocuments = orderRequest.OrderDocuments
                };

                await UploadReOrderDocuments(reorderUploadRequest, previousOrderId);

                if (orderRequest.OrderDocuments?.Any() == true)
                {
                    var orderFormPdf = orderRequest.OrderDocuments.Select(x => x.DocumentType == DocumentTypes.OrderFormPdf.ToString());

                    if (orderFormPdf?.Any() == true)
                    {
                        UploadOrderRequest uploadOrderFormRequest = new UploadOrderRequest()
                        {
                            OrderId = orderRequest.Id,
                            FacilityId = orderRequest.FacilityId,
                            ProviderId = orderRequest.ProviderId,
                            LoggedInUserDetails = orderRequest.LoggedInUserDetails,
                            OrderDocuments = orderRequest.OrderDocuments
                        };
                        await UploadOrderDocuments(uploadOrderFormRequest);
                    }
                }
                else
                {
                    LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_DocumentUploadSkipped, nameof(CreateOrder));
                }
            }

        }

        /// <summary>
        /// Sends email notifications to administrators about the new order
        /// </summary>
        private async System.Threading.Tasks.Task SendOrderCreationNotificationsAsync(OrderRequest orderRequest, Provider provider, Order order, string orderId, long whiteLabelId, bool isReorder)
        {
            if (provider?.WhiteLabel == null) return;

            LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_EmailNotificationStarted, nameof(CreateOrder));

            var adminUsers = await GetAdminUsersAsync(whiteLabelId);
            if (!adminUsers.Any()) return;

            var notificationTasks = adminUsers.Select(user =>
                SendOrderNotificationToUserAsync(user, provider, order, orderId, orderRequest.EmailComments, isReorder)
            );
            await System.Threading.Tasks.Task.WhenAll(notificationTasks);
        }

        /// <summary>
        /// Gets admin users for the specified white label
        /// </summary>
        private async Task<List<UserInvitation>> GetAdminUsersAsync(long whiteLabelId)
        {
            return await _iUserInvitationRepository
                .Find(x => x.WhiteLabelId == whiteLabelId
                        && x.IsInvitationAccepted
                        && x.IsActive == true
                        && !x.IsDeleted
                        && x.Role != null
                        && (x.Role.RoleName == UserRoles.Admin.GetDisplayName()
                            || x.Role.RoleName == UserRoles.OrderAdmin.GetDisplayName()))
                .ToListAsync();
        }

        /// <summary>
        /// Sends notification email to a specific user
        /// </summary>
        private async System.Threading.Tasks.Task SendOrderNotificationToUserAsync(UserInvitation user, Provider provider, Order orderRequest, string orderId, string comments, bool isReorder)
        {
            LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_AdminUsersFound, nameof(CreateOrder));

            NotificationTags tagNotifications = new();
            var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{orderRequest.WhiteLabel.UnqGUID}/{provider.WhiteLabel.LogoUrl!}", expiryMinutes: 240, forceDownload: false);

            var centralTimeZone = TimeZoneInfo.FindSystemTimeZoneById(ConstantHelper.CentralStandardTime);
            DateTime createdOnCentralTime = TimeZoneInfo.ConvertTimeFromUtc(orderRequest.CreatedOn, centralTimeZone);


            WhiteLabelDetailResponse whiteLabelDetailResponse = new WhiteLabelDetailResponse()
            {
                Domain = provider.WhiteLabel.Domain,
                MainDomain = provider.WhiteLabel.MainDomain,
                TopLevelDomain = provider.WhiteLabel.TopLevelDomain,
            };

            tagNotifications = new()
            {
                WhiteLabelLogoURL = whiteLabelLogoURL,
                WhiteLabelName = provider!.WhiteLabel.Name,
                Comment = orderRequest.EmailComments,
                OrderId = orderId,
                OrderLink = _azureCommEmailService.BuildTenantLink(whiteLabelDetailResponse, $"orders/view/{orderRequest.UnqGUID}"),
                ProviderName = string.Concat(provider?.FirstName, " ", provider?.LastName),
                Date = createdOnCentralTime.ToString(ConstantHelper.DateTimeFormats[2]),
                SupportEmail = $"{_iConfiguration["SupportEmail"]}",
            };

            var notificationModel = new NotificationModel
            {
                TemplateName = isReorder ? EmailTemplate.OrderFormSubmitted.ToString() : EmailTemplate.OrderRequestSubmitted.ToString(),
                To = user.Email,
                FromEmailAddress = provider!.WhiteLabel.SenderEmail,
                CCEmailAddress = provider!.WhiteLabel.CCEmailAddress,
                BCCEmailAddress = provider!.WhiteLabel.BCCEmailAddress,
                ReplyTo = provider!.WhiteLabel.ReplyTo,
                NotificationTags = tagNotifications
            };

            await _azureCommEmailService.SendTemplateEmail(notificationModel);

            LoggingHelper.LogInfo(ConstantHelper.Log_CreateOrder_EmailNotificationCompleted, nameof(CreateOrder));
        }

        public async Task<APIResponse<String>> UploadOrderDocuments(UploadOrderRequest request)
        {
            try
            {
                LoggingHelper.LogInfo(ConstantHelper.Log_UploadOrderDocuments_Started, nameof(UploadOrderDocuments));

                if (request == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.UploadOrderDocuments.InvalidRequest, ConstantHelper.Log_UploadOrderDocuments_InvalidRequest, nameof(UploadOrderDocuments));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                if (request.OrderDocuments == null || !request.OrderDocuments.Any())
                {
                    LoggingHelper.LogError(ApiErrorCodes.UploadOrderDocuments.NoDocumentFound, ConstantHelper.Log_UploadOrderDocuments_NoDocuments, nameof(UploadOrderDocuments));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.ErrorNoDocumentsProvided, null!);
                }

                if (request.UnqGuid != null && request.UnqGuid != Guid.Empty)
                {
                    var orderDetail = await _iOrderRepository.Find(x => x.UnqGUID == request.UnqGuid && !x.IsDeleted).FirstOrDefaultAsync();

                    if (orderDetail == null)
                    {
                        LoggingHelper.LogError(ApiErrorCodes.UploadOrderDocuments.OrderNotFound, ConstantHelper.Log_UploadOrderDocuments_OrderNotFound,
                       nameof(UploadOrderDocuments), request.LoggedInUserDetails?.UserInviteGuid);
                        return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                    }

                    request.OrderId = orderDetail.Id;
                }

                if (request.OrderId <= 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.UploadOrderDocuments.InvalidOrderId, ConstantHelper.Log_UploadOrderDocuments_InvalidOrderId,
                    nameof(UploadOrderDocuments), request.LoggedInUserDetails?.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                if (request.LoggedInUserDetails == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.UploadOrderDocuments.MissingUserDetails, ConstantHelper.Log_UploadOrderDocuments_MissingUserDetails, nameof(UploadOrderDocuments));
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.ErrorMissingUserDetails, null!);
                }

                LoggingHelper.LogInfo(ConstantHelper.Log_UploadOrderDocuments_ValidationPassed, nameof(UploadOrderDocuments));

                Guid providerOrganizationId = Guid.Empty;
                var whiteLabelGuid = request?.LoggedInUserDetails?.WhitelabelGuid;
                var roleName = request?.LoggedInUserDetails?.RoleName;

                if ((roleName == UserRoles.HealthcareProvider.GetDisplayName() || roleName == UserRoles.OfficeManager.GetDisplayName()) && request.ProviderId != Guid.Empty)
                {
                    providerOrganizationId = await _iProviderRepository.Find(x => x.UnqGUID == request.ProviderId && x.IsActive && !x.IsDeleted
                    && x.UserRole != null && x.UserRole.IsActive && !x.UserRole.IsDeleted
                    && x.UserRole.Organization != null && x.UserRole.Organization.IsActive && !x.UserRole.Organization.IsDeleted)
                                                                 .Include(p => p.UserRole)
                                                                     .ThenInclude(ur => ur.Organization)
                                                                 .Select(p => p.UserRole.Organization.UnqGUID)
                                                                 .FirstOrDefaultAsync();
                }

                LoggingHelper.LogInfo(ConstantHelper.Log_UploadOrderDocuments_UploadStarted, nameof(UploadOrderDocuments));

                var uploadTasks = request.OrderDocuments.Where(doc => doc.File != null)
                                                        .Select(async doc =>
                                    {
                                        var storage = new OrderMediaStorage
                                        {
                                            UnqGUID = Guid.NewGuid(),
                                            OrderId = (long)request.OrderId,
                                            CreatedBy = request.LoggedInUserDetails.UserInviteGuid,
                                            DocumentType = doc.DocumentType,
                                            DocumentName = doc.File.FileName,
                                            DocumentExtention = Path.GetExtension(doc.File.FileName),
                                            DocumentSize = doc.File.Length,
                                        };

                                        string filePath =
                                            (roleName == UserRoles.HealthcareProvider.GetDisplayName() ||
                                             roleName == UserRoles.OfficeManager.GetDisplayName())
                                             ? $"{whiteLabelGuid}/{providerOrganizationId}/{request.FacilityId}/Orders/{request.OrderId}/{doc.DocumentType}/{storage.UnqGUID}_{doc.File.FileName}"
                                             : $"{whiteLabelGuid}/Orders/{request.OrderId}/{doc.DocumentType}/{storage.UnqGUID}_{doc.File.FileName}";

                                        // Upload file
                                        var response = await _iBlobManager.UploadFileAsync(doc.File.OpenReadStream(), filePath);

                                        if (response != null)
                                            storage.DocumentUrl = filePath;

                                        return storage;
                                    })
                                    .ToList();

                var uploadedItems = await System.Threading.Tasks.Task.WhenAll(uploadTasks);

                await _iOrderMediaStorageRepository.AddRangeAsync(uploadedItems);
                await _iOrderMediaStorageRepository.SaveChangesAysnc();

                LoggingHelper.LogInfo(ConstantHelper.Log_UploadOrderDocuments_Completed, nameof(UploadOrderDocuments));

                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, string.Format(ConstantHelper.Save, "Order Document"), null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UploadOrderDocuments.UnhandledException,
                    ConstantHelper.Log_UploadOrderDocuments_UnhandledException,
                    nameof(UploadOrderDocuments),
                    request?.LoggedInUserDetails?.UserInviteGuid,
                    ex
                );

                return new APIResponse<string>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    ConstantHelper.UnhandledError,
                    null!
                );
            }
        }

        public async Task<APIResponse<GenericGridVM<OrderListVM>>> GetOrderList(PagingInfoVM request, string email)
        {
            try
            {
                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid(email);
                if (userInviteDetail.UserInviteGuid == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.GetOrderListErrorCodes.UserInviteNotFound, ConstantHelper.Log_GetOrderList_UserInviteNotFound,
                    nameof(GetOrderList));
                    return new APIResponse<GenericGridVM<OrderListVM>>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                GenericGridVM<OrderListVM> orderList = await _iOrderRepository.orderList(request, userInviteDetail.UserInviteGuid);

                var operationPermission = await _iOperationPermissionRepository.FindOneAsync(x => x.OperationName == UserOperationPermissions.OrderPriceVisible.ToString() && x.WhiteLabelId == userInviteDetail.WhiteLabelId && x.RoleId == userInviteDetail.RoleId && !x.IsDeleted);

                if (operationPermission == null)
                {
                    if (orderList.List != null)
                    {
                        foreach (var item in orderList.List)
                        {
                            item.TotalVal = null;
                        }
                    }
                }
                return new APIResponse<GenericGridVM<OrderListVM>>(HttpStatusCode.OK, APIStatus.Success, orderList, null!, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.GetOrderListErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(GetOrderList),
                    null,
                    ex
                );

                return new APIResponse<GenericGridVM<OrderListVM>>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    ConstantHelper.UnhandledError,
                    null!
                );
            }
        }

        public async Task<APIResponse<OrderDashboardCountResponse>> GetOrderDashboardCounts(Guid userInviteGuid)
        {
            try
            {
                var orderDashbordCountDetails = await _iOrderRepository.GetOrderCountsByInviteGuid(userInviteGuid);

                OrderDashboardCountResponse orderDashboardCountResponse = new OrderDashboardCountResponse()
                {
                    TotalOrders = orderDashbordCountDetails.TotalOrders,
                    PendingIVRReview = orderDashbordCountDetails.PendingIVRReview,
                    PendingOrderReview = orderDashbordCountDetails.PendingOrderReview,
                    CompleteOrders = orderDashbordCountDetails.CompleteOrders,
                    RejectedOrders = orderDashbordCountDetails.RejectedOrders
                };

                return new APIResponse<OrderDashboardCountResponse>(HttpStatusCode.OK, APIStatus.Success, orderDashboardCountResponse, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(GetOrderDashboardCounts),
                    userInviteGuid,
                    ex
                );

                return new APIResponse<OrderDashboardCountResponse>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    ConstantHelper.UnhandledError,
                    null!
                );
            }
        }

        public async Task<APIResponse<OrderDetailResponse>> GetOrderDetailByGuid(Guid orderGuid, string email)
        {
            try
            {
                Order order = new Order();
                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid(email);
                order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == orderGuid && !x.IsDeleted);

                if (order == null)
                {
                    //Add log
                    return new APIResponse<OrderDetailResponse>(HttpStatusCode.NotFound, APIStatus.Warning, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
                }

                var orderDetail = await _iOrderRepository.GetOrderDetailByGuid(orderGuid, userInviteDetail.UserInviteGuid);
                if (orderDetail == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderDetailErrorCodes.OrderNotFound, ConstantHelper.Log_GetOrderDetailByGuid_OrderNotFound,
                    nameof(GetOrderDetailByGuid), userInviteDetail.UserInviteGuid);
                    return new APIResponse<OrderDetailResponse>(HttpStatusCode.NotFound, APIStatus.Warning, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
                }

                var fhirDet = await _FHIRService.GetServiceRequestByIdAsync(orderDetail.ServiceFHIRId);
                if (order.WhiteLabelId != userInviteDetail.WhiteLabelId)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderDetailErrorCodes.InvalidWhiteLabelId, ConstantHelper.Log_GetOrderDetailByGuid_InvalidWhiteLabelId, nameof(GetOrderDetailByGuid), userInviteDetail.UserInviteGuid);
                    return new APIResponse<OrderDetailResponse>(HttpStatusCode.NotFound, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                var operationPermission = await GetUserOperationPermissions(userInviteDetail.WhiteLabelId, userInviteDetail.RoleId);
                if (!operationPermission.Any(x => x.OperationName == UserOperationPermissions.ViewOrder.ToString()))
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderDetailErrorCodes.UserHasNotValidPermission, ConstantHelper.Log_GetOrderDetailByGuid_InvalidUser, nameof(GetOrderDetailByGuid), userInviteDetail.UserInviteGuid);
                    return new APIResponse<OrderDetailResponse>(HttpStatusCode.NotFound, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                OrderDetailResponse orderDetailResponse = new OrderDetailResponse();
                orderDetailResponse.CreatedBy = orderDetail.CreatedBy;
                orderDetailResponse.CreatedOn = orderDetail.CreatedOn;
                orderDetailResponse.IVRStatus = orderDetail.IVRStatus;
                orderDetailResponse.OrderStatus = orderDetail.OrderStatus;
                orderDetailResponse.OrderId = orderDetail.OrderId;
                orderDetailResponse.EpisodeId = orderDetail.EpisodeId;

                ProviderInfo providerInfo = new ProviderInfo();

                if (orderDetail.FacilityDetail != null)
                {
                    var facilityDetail = orderDetail.FacilityDetail[0];
                    providerInfo.FacilityName = facilityDetail.FacilityName;
                    providerInfo.FacilityId = facilityDetail.UnqGUID;
                    providerInfo.FacilityPhoneNo = facilityDetail.FacilityPhoneNo;
                    providerInfo.Address = facilityDetail.Address;
                    providerInfo.FacilityContactPhoneNo = facilityDetail.FacilityContactPhoneNo;
                    providerInfo.FacilityContactEmail = facilityDetail.FacilityContactEmail;
                    providerInfo.FacilityContactName = facilityDetail.FacilityContactName;
                }

                if (orderDetail.ProviderDetail != null)
                {
                    var providerDetail = orderDetail.ProviderDetail[0];
                    providerInfo.ProviderId = providerDetail.UnqGUID;
                    providerInfo.ProviderEmail = providerDetail.Email;
                    providerInfo.ProviderName = providerDetail.ProviderName;
                    providerInfo.PhysicianNPI = providerDetail.PhysicianNPI;
                    providerInfo.SalesRep = providerDetail.SalesRep;
                    providerInfo.ProviderTitle = providerDetail.ProviderTitle;
                }

                PatientDetail patientDetail = new PatientDetail()
                {
                    FirstName = orderDetail.PatientFirstName,
                    LastName = orderDetail.PatientLastName,
                    Dob = orderDetail.PatientDOB,

                };

                ServiceInfo serviceInfo = new ServiceInfo()
                {
                    ExpectedServiceDate = orderDetail.ServiceDate,
                    ShippingSpeed = orderDetail.ShippingSpeed,
                    TrackingNumber = orderDetail.TrackingNumber,
                    ShippingAddress = orderDetail.ShippingAddress,
                    ShippingCarrier = orderDetail.ShippingCarrier,
                    DeliveryDate = orderDetail.DeliveryDate
                };

                PatientWrapper patientWrapper = new PatientWrapper()
                {
                    ProviderInfo = providerInfo,
                    Patient = patientDetail,
                    ServiceInfo = serviceInfo
                };
                orderDetailResponse.Patient = patientWrapper;

                #region FHIR Clinical Data
                if (fhirDet != null)
                {
                    #region
                    if (fhirDet.Patient != null && fhirDet.Patient.Id != null)
                    {
                        foreach (var item in fhirDet.Patient.Telecom)
                        {
                            if (item.System == ContactPoint.ContactPointSystem.Email)
                                orderDetailResponse.Patient.Patient.Email = item.Value;
                            else if (item.System == ContactPoint.ContactPointSystem.Phone)
                                orderDetailResponse.Patient.Patient.Phone = item.Value;
                        }
                        var address = fhirDet.Patient.Address.FirstOrDefault();
                        if (address != null)
                        {
                            orderDetailResponse.Patient.Patient.Address = address.Line.FirstOrDefault();
                        }
                        orderDetailResponse.Patient.Patient.Gender = fhirDet.Patient.Gender.ToString();
                    }
                    #endregion
                    #region Observation-Clinical data
                    if (fhirDet.Observations != null)
                    {
                        orderDetailResponse.wound = new patientWound();
                        orderDetailResponse.wound.wound = new Wound();
                        orderDetailResponse.wound.facility = new FacilityInfo();
                        orderDetailResponse.wound.applicationHistory = new ApplicationHistory();
                        orderDetailResponse.wound.therapy = new Therapy();

                        foreach (var component in fhirDet.Observations.Component ?? Enumerable.Empty<Observation.ComponentComponent>())
                        {
                            var code = component.Code?.Coding?.FirstOrDefault()?.Code
                                       ?? component.Code?.Coding?.FirstOrDefault()?.Display
                                       ?? component.Code?.Text;

                            if (string.IsNullOrWhiteSpace(code))
                                continue;



                            switch (code.ToLower()) // case-insensitive
                            {
                                case "wound depth":
                                    var quantity = component.Value as Quantity;
                                    if (quantity != null)
                                    {
                                        var value = quantity.Value.Value;
                                        orderDetailResponse.wound.wound.depth = $"{value}";
                                    }
                                    break;
                                case "wound length":
                                    quantity = component.Value as Quantity;
                                    if (quantity != null)
                                    {
                                        var value = quantity.Value.Value;
                                        orderDetailResponse.wound.wound.length = $"{value}";
                                    }
                                    break;
                                case "wound width":
                                    quantity = component.Value as Quantity;
                                    if (quantity != null)
                                    {
                                        var value = quantity.Value.Value;
                                        orderDetailResponse.wound.wound.width = $"{value}";
                                    }
                                    break;
                                case "area":
                                    quantity = component.Value as Quantity;
                                    if (quantity != null)
                                    {
                                        var value = quantity.Value.Value;
                                        orderDetailResponse.wound.wound.area = $"{value}";
                                    }
                                    break;
                                case "wound type":
                                    var valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.woundTypeText = $"{value}";
                                    }
                                    var textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.type = textString;
                                    break;
                                case "body region":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.bodyRegionText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.bodyRegion = textString;
                                    break;
                                case "region group":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.regionGroup = $"{value}";
                                    }
                                    break;
                                case "laterality":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.lateralityText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.laterality = textString;
                                    break;
                                case "stage":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.stageText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.stage = textString;
                                    break;
                                case "venous":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.venousText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.venous = textString;
                                    break;
                                case "complication type":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.complicationTypeText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.complicationType = textString;
                                    break;
                                case "mechanism":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.mechanismText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.mechanism = textString;
                                    break;
                                case "diabetes type":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.diabetesTypeText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.diabetesType = textString;
                                    break;
                                case "encounter type":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.encounterTypeText = $"{value}";
                                    }
                                    textString = component.Code?.Text;
                                    if (textString != null)
                                        orderDetailResponse.wound.wound.encounterType = textString;
                                    break;
                                case "wound duration":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.wound.woundDuration = $"{value}";
                                    }
                                    break;
                                case "diagnosis date":
                                    var dateString = component.Value as FhirDateTime;
                                    if (dateString != null)
                                    {
                                        var value = dateString.Value;
                                        orderDetailResponse.wound.wound.dateOfDiagnosis = $"{value}";
                                    }
                                    break;
                                case "conservative care start date":
                                    dateString = component.Value as FhirDateTime;
                                    if (dateString != null)
                                    {
                                        var value = dateString.Value;
                                        orderDetailResponse.wound.therapy.startDate = value;
                                    }
                                    break;
                                case "conservative care end date":
                                    dateString = component.Value as FhirDateTime;
                                    if (dateString != null)
                                    {
                                        var value = dateString.Value;
                                        orderDetailResponse.wound.therapy.endDate = value;
                                    }
                                    break;
                                case "previously used therapies consent":
                                    var boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.therapy.confirmConservativeTherapy = (bool)value;
                                    }
                                    break;
                                case "previously used therapies consent npwt":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.therapy.confirmNpwtTherapy = (bool)value;
                                    }
                                    break;
                                case "previously used therapies consent adjunctive":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.therapy.confirmAdjunctiveTherapy = (bool)value;
                                    }
                                    break;
                                case "first application date":
                                    dateString = component.Value as FhirDateTime;
                                    if (dateString != null)
                                    {
                                        var value = dateString.Value;
                                        orderDetailResponse.wound.applicationHistory.firstApplicationDate = value;
                                    }
                                    break;
                                case "application number":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.applicationHistory.applicationNumber = $"{value}";
                                    }
                                    break;
                                case "facility place of service":
                                    valString = component.Value as FhirString;
                                    if (valString != null)
                                    {
                                        var value = valString.Value;
                                        orderDetailResponse.wound.facility.placeOfService = $"{value}";
                                    }
                                    break;
                                case "facility consent patient under post-op":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.facility.postOpGlobalPeriod = (bool)value;
                                    }
                                    break;
                                case "facility consent medicare part b":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.facility.medicarePartBAuthorized = (bool)value;
                                    }
                                    break;
                                case "facility consent patient under medicare part a":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.facility.medicarePartAStay = (bool)value;
                                    }
                                    break;
                                case "facility consent family consent":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.facility.hospiceFamilyConsent = (bool)value;
                                    }
                                    break;
                                case "facility consent clinically necessary":
                                    boolString = component.Value as FhirBoolean;
                                    if (boolString != null)
                                    {
                                        var value = boolString.Value;
                                        orderDetailResponse.wound.facility.hospiceClinicallyNecessary = (bool)value;
                                    }
                                    break;
                                case "previous surgery cpt":
                                    var cptString = component.Value as FhirString;
                                    if (cptString != null && !string.IsNullOrEmpty(cptString.Value))
                                    {
                                        orderDetailResponse.wound.facility.previousSurgeryCpt = cptString?.Value;
                                    }
                                    break;
                                case "previous surgery date":
                                    dateString = component.Value as FhirDateTime;
                                    if (dateString != null)
                                    {
                                        var value = dateString.Value;
                                        orderDetailResponse.wound.facility.previousSurgeryDate = value;
                                    }
                                    break;
                                case "medicare days in facility":
                                    var intString = component.Value as Integer;
                                    if (intString != null)
                                    {
                                        var value = intString.Value;
                                        orderDetailResponse.wound.facility.medicareDaysInFacility = $"{value}";
                                    }
                                    break;
                                default:
                                    // Optional: log unknown components
                                    break;
                            }
                        }
                    }
                    #endregion
                    #region ICD Code
                    if (fhirDet.Conditions != null)
                    {

                        var primaryCode = fhirDet.Conditions.Code?.Coding?.FirstOrDefault()?.Code
                                       ?? fhirDet.Conditions.Code?.Coding?.FirstOrDefault()?.Display
                                       ?? fhirDet.Conditions.Code?.Text;
                        var primaryCodeText = fhirDet.Conditions.Code?.Coding?.FirstOrDefault()?.Display;
                        var secondaryCode = fhirDet.Conditions.Code?.Coding?.LastOrDefault()?.Code
                                       ?? fhirDet.Conditions.Code?.Coding?.LastOrDefault()?.Display
                                       ?? fhirDet.Conditions.Code?.Text;
                        var secondaryCodeText = fhirDet.Conditions.Code?.Coding?.LastOrDefault()?.Display;

                        if (primaryCode != null)
                        {
                            orderDetailResponse.wound.wound.icd10Primary = primaryCode;
                            orderDetailResponse.wound.wound.icd10PrimaryText = primaryCodeText;
                        }
                        if (secondaryCode != null)
                        {
                            orderDetailResponse.wound.wound.icd10Secondary = secondaryCode;
                            orderDetailResponse.wound.wound.icd10SecondaryText = secondaryCodeText;
                        }
                    }
                    #endregion
                    #region CPT Code
                    if (fhirDet.Procedures != null && fhirDet.Procedures.Id != null)
                    {
                        CptCodes cptListMain = new CptCodes();
                        string additionalCPT = string.Empty;
                        foreach (var item in fhirDet.Procedures.Code.Coding)
                        {
                            if (item.Display.ToLower() == "main")
                            {
                                if (item.Code == "15271")
                                    cptListMain.cpt_1 = true;
                                else if (item.Code == "15272")
                                    cptListMain.cpt_2 = true;
                                else if (item.Code == "15273")
                                    cptListMain.cpt_3 = true;
                                else if (item.Code == "15274")
                                    cptListMain.cpt_4 = true;
                                else if (item.Code == "15275")
                                    cptListMain.cpt_5 = true;
                                else if (item.Code == "15276")
                                    cptListMain.cpt_6 = true;
                                else if (item.Code == "15277")
                                    cptListMain.cpt_7 = true;
                                else if (item.Code == "15278")
                                    cptListMain.cpt_8 = true;
                            }
                            else if (item.Display.ToLower() == "additional")
                            {
                                if (string.IsNullOrEmpty(additionalCPT))
                                    additionalCPT = item.Code;
                                else
                                    additionalCPT += $",{item.Code}";
                            }
                        }
                        orderDetailResponse.wound.wound.cptCodes = cptListMain;
                        orderDetailResponse.wound.wound.cptCodes.Additional = additionalCPT;
                    }
                    #endregion
                    #region Coverage - Primary Insurance
                    if (fhirDet.PrimaryInsurance != null && fhirDet.PrimaryInsurance.Id != null)
                    {
                        orderDetailResponse.Patient.primaryInsurance = new InsuranceVM();
                        foreach (var item in fhirDet.PrimaryInsurance.Identifier)
                        {
                            if (item.System.Contains("/coverage"))
                                orderDetailResponse.Patient.primaryInsurance.insuranceId = item?.Value;
                            else if (item.System.Contains("/name"))
                                orderDetailResponse.Patient.primaryInsurance.insuranceText = item?.Value;
                            else if (item.System.Contains("/member-id"))
                                orderDetailResponse.Patient.primaryInsurance.memberId = item?.Value;
                            else if (item.System.Contains("/payerPhone"))
                                orderDetailResponse.Patient.primaryInsurance.payerPhone = item?.Value;
                            else if (item.System.Contains("/planType"))
                                orderDetailResponse.Patient.primaryInsurance.planType = item?.Value;
                            else if (item.System.Contains("/physicianStatus"))
                                orderDetailResponse.Patient.primaryInsurance.physicianStatus = item?.Value;
                            else if (item.System.Contains("/secondaryInsurance"))
                                orderDetailResponse.Patient.primaryInsurance.hasSecondaryInsurance = !string.IsNullOrEmpty(item.Value) && bool.TryParse(item.Value, out var result) && result;
                        }
                        foreach (var item in fhirDet.PrimaryInsurance.Extension)
                        {
                            if (item.Url.Contains("/relationToPatient"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.primaryInsurance.relationshipToPatient = valString?.Value;
                            }
                            else if (item.Url.Contains("/subscriberPhone"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.primaryInsurance.subscriberPhone = valString?.Value;
                            }
                            else if (item.Url.Contains("/subscriberName"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.primaryInsurance.subscriberName = valString?.Value;
                            }
                            else if (item.Url.Contains("/subscriberVal"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.primaryInsurance.subscriber = valString?.Value;
                            }
                        }
                        orderDetailResponse.Patient.primaryInsurance.subscriber = fhirDet.PrimaryInsurance.Network;
                    }
                    #endregion
                    #region Coverage - Secondary Insurance
                    if (fhirDet.SecondaryInsurance != null && fhirDet.SecondaryInsurance.Id != null)
                    {
                        orderDetailResponse.Patient.secondaryInsurance = new InsuranceVM();
                        foreach (var item in fhirDet.SecondaryInsurance.Identifier)
                        {
                            if (item.System.Contains("/coverage"))
                                orderDetailResponse.Patient.secondaryInsurance.insuranceId = item?.Value;
                            else if (item.System.Contains("/name"))
                                orderDetailResponse.Patient.secondaryInsurance.insuranceText = item?.Value;
                            else if (item.System.Contains("/member-id"))
                                orderDetailResponse.Patient.secondaryInsurance.memberId = item?.Value;
                            else if (item.System.Contains("/payerPhone"))
                                orderDetailResponse.Patient.secondaryInsurance.payerPhone = item?.Value;
                            else if (item.System.Contains("/planType"))
                                orderDetailResponse.Patient.secondaryInsurance.planType = item?.Value;
                            else if (item.System.Contains("/physicianStatus"))
                                orderDetailResponse.Patient.secondaryInsurance.physicianStatus = item?.Value;
                        }

                        foreach (var item in fhirDet.SecondaryInsurance.Extension)
                        {
                            if (item.Url.Contains("/relationToPatient"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.secondaryInsurance.relationshipToPatient = valString?.Value;
                            }
                            else if (item.Url.Contains("/subscriberPhone"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.secondaryInsurance.subscriberPhone = valString?.Value;
                            }
                            else if (item.Url.Contains("/subscriberName"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.secondaryInsurance.subscriberName = valString?.Value;
                            }
                            else if (item.Url.Contains("/subscriberVal"))
                            {
                                var valString = item.Value as FhirString;
                                orderDetailResponse.Patient.secondaryInsurance.subscriber = valString?.Value;
                            }
                        }

                        orderDetailResponse.Patient.secondaryInsurance.subscriber = fhirDet.SecondaryInsurance.Network;
                    }
                    #endregion
                    #region ChargeItem - OrderItems
                    List<Cart> productDetailCart = new List<Cart> { new Cart() };
                    foreach (var item in orderDetail.ProductDetails)
                    {
                        var orderItem = _iOrderProductItemRepository.FindOne(a => a.UnqGUID == item.UnqGUID);
                        if (orderItem != null)
                        {
                            var chargeItemFHIR = _FHIRService.GetResourceByIdAsync<ChargeItem>(orderItem.ProductItemFHIRId, null);
                            if (chargeItemFHIR != null)
                            {

                            }

                        }
                    }
                    #endregion
                }
                #endregion

                orderDetailResponse.SelectedProductDetails = orderDetail.SelectedProductDetails;
                orderDetailResponse.OrderHistoryDetails = orderDetail.OrderHistoryDetails;
                List<CartItem> cartItems = new List<CartItem>();
                if (orderDetail.ProductDetails != null && orderDetail.ProductDetails.Count() > 0)
                {
                    foreach (var product in orderDetail.ProductDetails)
                    {
                        CartItem cartItem = new CartItem()
                        {
                            UnqGUID = product.UnqGUID,
                            ProductName = product.ProductName,
                            QCode = product.QCode,
                            ProductId = product.ProductId,
                            ManufactureName = product.ManufacturerName,
                            MueLimit = product.MUELimit,
                            DiscountRate = product.DiscountPer,//operationDetails.Any(x => x.OperationName == UserOperationPermissions.DiscountRateVisible.ToString()) ? product.DiscountPer : null,
                            DiscountPrice = product.DiscountAmt,//operationDetails.Any(x => x.OperationName == UserOperationPermissions.DiscountPriceVisible.ToString()) ? product.DiscountAmt : null,
                            ItemTotal = product.NetAmt,//operationDetails.Any(x => x.OperationName == UserOperationPermissions.TotalPriceVisible.ToString()) ? product.NetAmt : null,
                            Quantity = product.Quantity,
                            GrossAmount = product.GrossAmt, // operationDetails.Any(x => x.OperationName == UserOperationPermissions.SubTotalPriceVisible.ToString())
                            NationalASP = product.NationalASP
                        };
                        SizeDetail sizeDetail = new SizeDetail()
                        {
                            Id = product.ProductSizeMappingId,
                            ProductSizeMappingUnqGUID = product.ProductSizeMappingUnqGUID,
                            Label = product.SizeDesc,
                            Width = product.Width,
                            Area = product.Area ?? 0,
                            Length = product.Length,
                            SizeUnit = product.SizeUnit,
                            DiscSize = product.DiscSize,
                            MMValue = product.MMValue,
                            Price =  product.Price * product.Area,
                        };
                        cartItem.Size = sizeDetail;
                        cartItems.Add(cartItem);
                    }
                }
                orderDetailResponse.Cart = cartItems;
                orderDetailResponse.OrderImages = orderDetail.OrderImages;
                return new APIResponse<OrderDetailResponse>(HttpStatusCode.OK, APIStatus.Success, orderDetailResponse, ConstantHelper.SuccessFullyFetch, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.Log_GetOrderDetailByGuid_UnhandledException,
                    nameof(GetOrderDetailByGuid),
                    null,
                    ex
                );

                return new APIResponse<OrderDetailResponse>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    ConstantHelper.UnhandledError,
                    null!
                );
            }
        }

        public async Task<(bool IsSuccess, byte[]? FileBytes, string? Message, APIStatus Status)> GetOrderDocumentsAsync(DownloadDocumentsRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.OrderId))
            {
                return (false, null, ConstantHelper.InvalidRequest, APIStatus.Failure);
            }

            var order = await _iOrderRepository.Find(x => x.OrderId == request.OrderId && !x.IsDeleted).FirstOrDefaultAsync();
            if (order == null)
            {
                return (false, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), APIStatus.Failure);
            }

            var documents = await _iOrderMediaStorageRepository.Find(x => x.OrderId == order.Id && !x.IsDeleted && x.DocumentType == request.DocType).ToListAsync();
            if (documents == null || !documents.Any())
            {
                return (false, null, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Documents), APIStatus.NotFound);
            }

            // ZIP documents in-memory
            using var memoryStream = new MemoryStream();

            try
            {
                using (var zip = new ZipArchive(memoryStream, ZipArchiveMode.Create, true))
                {
                    using (var httpClient = new HttpClient() { Timeout = TimeSpan.FromMinutes(5) })
                    {
                        foreach (var doc in documents)
                        {
                            var entry = zip.CreateEntry(doc.DocumentName, CompressionLevel.Optimal);
                            using var entryStream = entry.Open();

                            var sasUrl = _iBlobManager.GetSasUrl(doc.DocumentUrl, 15, true);

                            await DownloadDocumentWithRetriesAsync(httpClient, sasUrl, entryStream);
                        }
                    }
                }
            }
            catch (Exception ex)
            {

                return (false, null, ConstantHelper.FailedToDownloadDocument, APIStatus.Failure);
            }

            memoryStream.Position = 0;
            return (true, memoryStream.ToArray(), ConstantHelper.DocumentDownloadSucess, APIStatus.Success);
        }

        private async System.Threading.Tasks.Task DownloadDocumentWithRetriesAsync(HttpClient httpClient, string sasUrl, Stream entryStream)
        {
            const int maxRetries = 3;
            int attempt = 0;
            while (attempt < maxRetries)
            {
                try
                {
                    using (var response = await httpClient.GetAsync(sasUrl, HttpCompletionOption.ResponseHeadersRead))
                    {
                        response.EnsureSuccessStatusCode();  // Throw if not 2xx
                        using (var stream = await response.Content.ReadAsStreamAsync())
                        {
                            await stream.CopyToAsync(entryStream);
                        }
                    }
                    return;
                }
                catch (HttpRequestException httpEx)
                {
                    attempt++;
                    if (attempt >= maxRetries) throw;
                    await System.Threading.Tasks.Task.Delay(2000 * attempt);
                }
                catch (Exception ex)
                {

                    throw;
                }
            }
        }

        public async Task<APIResponse<String>> UpdateIVRStatus(IVRStatusRequest request)
        {
            try
            {
                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid(request.Email!);
                if (string.IsNullOrEmpty(userInviteDetail.RoleName))
                {
                    LoggingHelper.LogError(ApiErrorCodes.IVRStatusErrorCodes.InvalidUser, ConstantHelper.Log_UpdateIVRStatus_InvalidUser, nameof(UpdateIVRStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                if (request.IvrStatus != IVRFormStatus.Pending.GetDisplayName() && request.IvrStatus != IVRFormStatus.NA.GetDisplayName() && request.IvrStatus != IVRFormStatus.SentToManufacturer.GetDisplayName() && request.IvrStatus != IVRFormStatus.Rejected.GetDisplayName() && request.IvrStatus != IVRFormStatus.Verified.GetDisplayName())
                {
                    LoggingHelper.LogError(ApiErrorCodes.IVRStatusErrorCodes.InvalidStatus, ConstantHelper.Log_UpdateIVRStatus_InvalidIVRStatus, nameof(UpdateIVRStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                var operationPermission = await _iOperationPermissionRepository.FindOneAsync(x => x.OperationName == UserOperationPermissions.UpdateOrderStatus.ToString() && x.WhiteLabelId == userInviteDetail.WhiteLabelId && x.RoleId == userInviteDetail.RoleId && !x.IsDeleted);
                if (operationPermission == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.IVRStatusErrorCodes.NoPermission, ConstantHelper.Log_UpdateIVRStatus_NoPermission, nameof(UpdateIVRStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                var order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == request.OrderId);
                if (order == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.IVRStatusErrorCodes.OrderNotFound, ConstantHelper.Log_UpdateIVRStatus_OrderNotFound, nameof(UpdateIVRStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Failure, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
                }

                if (order.OrderStatus != OrderFormStatus.Pending.GetDisplayName() || order.IsReorder == true)
                {
                    LoggingHelper.LogError(ApiErrorCodes.IVRStatusErrorCodes.OrderInProgress, ConstantHelper.Log_UpdateIVRStatus_OrderInProgress, nameof(UpdateIVRStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.OrderProcessIsInProgress, null!);
                }

                bool isEmailNotificationNeedToSend = (request.IvrStatus == IVRFormStatus.Verified.GetDisplayName() || request.IvrStatus == IVRFormStatus.SentToManufacturer.GetDisplayName() || request.IvrStatus == IVRFormStatus.Rejected.GetDisplayName());
                var provider = await _iProviderRepository.FindOneAsync(x => x.Id == order.ProviderId);
                order.IVRStatus = request.IvrStatus;
                order.UpdatedBy = userInviteDetail.UserInviteGuid;
                order.UpdatedOn = DateTime.UtcNow;
                _iOrderRepository.Update(order);

                OrderHistoryManagement orderHistoryManagement = new OrderHistoryManagement()
                {
                    UnqGUID = Guid.NewGuid(),
                    Comment = request.Comment,
                    IsEmailSendToAdmin = false,
                    Status = request.IvrStatus,
                    OrderId = order.Id,
                    IsActive = true,
                    HistoryStatement = $"{string.Concat(userInviteDetail!.InviteUserFirstName, " ", userInviteDetail.InviteUserLastName)} has changed IVR Form status to {request.IvrStatus}.",
                    CreatedBy = userInviteDetail.UserInviteGuid,
                    CreatedOn = DateTime.UtcNow,
                    IsDeleted = false,
                    IsEmailSendToProvider = isEmailNotificationNeedToSend ? request.IsEmailSentToProvider : false
                };
                _iOrderHistoryManagementRepository.Add(orderHistoryManagement);

                await _iOrderRepository.SaveChangesAysnc();

                if (isEmailNotificationNeedToSend && request.IsEmailSentToProvider == true && provider != null && provider.WhiteLabel != null)
                {
                    string emailTemplateName;

                    switch (request.IvrStatus)
                    {
                        case var status when status == IVRFormStatus.Verified.GetDisplayName():
                            emailTemplateName = EmailTemplate.IVRVerifiedStatus.ToString();
                            break;

                        case var status when status == IVRFormStatus.SentToManufacturer.GetDisplayName():
                            emailTemplateName = EmailTemplate.IVRSentToManufacturer.ToString();
                            break;

                        default:
                            emailTemplateName = EmailTemplate.IVRVerificationReject.ToString();
                            break;
                    }
                    NotificationTags tagNotifications = new();
                    var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{userInviteDetail.WhitelabelGuid}/{userInviteDetail.WhitelabelLogoUrl!}", forceDownload: false);

                    WhiteLabelDetailResponse whiteLabelDetailResponse = new WhiteLabelDetailResponse()
                    {
                        Domain = provider.WhiteLabel.Domain,
                        MainDomain = provider.WhiteLabel.MainDomain,
                        TopLevelDomain = provider.WhiteLabel.TopLevelDomain,
                    };

                    tagNotifications = new()
                    {
                        WhiteLabelLogoURL = whiteLabelLogoURL,
                        WhiteLabelName = userInviteDetail?.WhitelabelName,
                        SupportEmail = $"{_iConfiguration["SupportEmail"]}",
                        Comment = request.Comment,
                        OrderId = order.OrderId,
                        AdminName = string.Concat(userInviteDetail!.InviteUserFirstName, " ", userInviteDetail.InviteUserLastName),
                        OrderLink = _azureCommEmailService.BuildTenantLink(whiteLabelDetailResponse, $"orders/view/{order.UnqGUID}")
                    };
                    var notificationModel = new NotificationModel
                    {
                        TemplateName = emailTemplateName,
                        To = provider?.Email,
                        FromEmailAddress = userInviteDetail.SenderEmail,
                        CCEmailAddress = provider!.WhiteLabel.CCEmailAddress,
                        BCCEmailAddress = provider!.WhiteLabel.BCCEmailAddress,
                        ReplyTo = provider!.WhiteLabel.ReplyTo,
                        NotificationTags = tagNotifications
                    };

                    await _azureCommEmailService.SendTemplateEmail(notificationModel);
                }

                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.IVRStatusUpdateSuccess, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(UpdateIVRStatus),
                    null,
                    ex
                );

                return new APIResponse<String>(HttpStatusCode.InternalServerError, APIStatus.Failure, null!, ConstantHelper.UnhandledError, null!);
            }
        }

        public async Task<APIResponse<String>> UpdateOrderFormStatus(OrderFormStatusUpdateRequest request)
        {
            try
            {
                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid(request.Email!);
                if (string.IsNullOrEmpty(userInviteDetail.RoleName))
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormStatusErrorCodes.InvalidUser, ConstantHelper.Log_UpdateOrderFormStatus_InvalidUser, nameof(UpdateOrderFormStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                if (request.OrderFormStatus != OrderFormStatus.Pending.GetDisplayName() && request.OrderFormStatus != OrderFormStatus.ConfirmedByManufacturer.GetDisplayName() && request.OrderFormStatus != OrderFormStatus.SubmittedToManufacturer.GetDisplayName())
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormStatusErrorCodes.InvalidStatus, ConstantHelper.Log_UpdateOrderFormStatus_InvalidStatus, nameof(UpdateOrderFormStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                var operationPermission = await _iOperationPermissionRepository.FindOneAsync(x => x.OperationName == UserOperationPermissions.UpdateOrderStatus.ToString() && x.WhiteLabelId == userInviteDetail.WhiteLabelId && x.RoleId == userInviteDetail.RoleId && !x.IsDeleted);
                if (operationPermission == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormStatusErrorCodes.NoPermission, ConstantHelper.Log_UpdateOrderFormStatus_NoPermission, nameof(UpdateOrderFormStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                var order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == request.OrderId);
                if (order == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormStatusErrorCodes.OrderNotFound, ConstantHelper.Log_UpdateOrderFormStatus_OrderNotFound, nameof(UpdateOrderFormStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Failure, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
                }

                if ((request.OrderFormStatus == OrderFormStatus.SubmittedToManufacturer.GetDisplayName() || request.OrderFormStatus == OrderFormStatus.ConfirmedByManufacturer.GetDisplayName()) && (order.IVRStatus != IVRFormStatus.NA.GetDisplayName() && order.IVRStatus != IVRFormStatus.Verified.GetDisplayName()))
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormStatusErrorCodes.IVRVerificationPending, ConstantHelper.Log_UpdateOrderFormStatus_IVRVerificationPending, nameof(UpdateOrderFormStatus), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.IvrVerificationPending, null!);
                }

                var provider = await _iProviderRepository.FindOneAsync(x => x.Id == order.ProviderId);
                order.OrderStatus = request.OrderFormStatus;
                order.UpdatedBy = userInviteDetail.UserInviteGuid;
                order.UpdatedOn = DateTime.UtcNow;
                if (request.OrderFormStatus == OrderFormStatus.ConfirmedByManufacturer.GetDisplayName())
                {
                    order.ShippingAddress = request.ShippingAddress;
                    order.ShippingCarrier = request.ShippingCarrier;
                    order.ShippingSpeed = request.ShippingSpeed;
                    order.TrackingNumber = request.TrackingNumber;
                }
                _iOrderRepository.Update(order);

                OrderHistoryManagement orderHistoryManagement = new OrderHistoryManagement()
                {
                    UnqGUID = Guid.NewGuid(),
                    Comment = request.Comment,
                    IsEmailSendToAdmin = false,
                    Status = request.OrderFormStatus,
                    OrderId = order.Id,
                    IsActive = true,
                    HistoryStatement = $"{string.Concat(userInviteDetail!.InviteUserFirstName, " ", userInviteDetail.InviteUserLastName)} has changed Order Form status to {request.OrderFormStatus}.",
                    CreatedBy = userInviteDetail.UserInviteGuid,
                    CreatedOn = DateTime.UtcNow,
                    IsDeleted = false,
                    IsEmailSendToProvider = (request.OrderFormStatus == OrderFormStatus.SubmittedToManufacturer.GetDisplayName() || request.OrderFormStatus == OrderFormStatus.ConfirmedByManufacturer.GetDisplayName()) ? request.IsEmailSentToProvider : false
                };
                _iOrderHistoryManagementRepository.Add(orderHistoryManagement);
                await _iOrderRepository.SaveChangesAysnc();

                if ((request.OrderFormStatus == OrderFormStatus.SubmittedToManufacturer.GetDisplayName() || request.OrderFormStatus == OrderFormStatus.ConfirmedByManufacturer.GetDisplayName()) && request.IsEmailSentToProvider == true)
                {
                    NotificationTags tagNotifications = new();
                    var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{userInviteDetail.WhitelabelGuid}/{userInviteDetail.WhitelabelLogoUrl!}", forceDownload: false);

                    WhiteLabelDetailResponse whiteLabelDetailResponse = new WhiteLabelDetailResponse()
                    {
                        Domain = provider.WhiteLabel.Domain,
                        MainDomain = provider.WhiteLabel.MainDomain,
                        TopLevelDomain = provider.WhiteLabel.TopLevelDomain,
                    };

                    tagNotifications = new()
                    {
                        WhiteLabelLogoURL = whiteLabelLogoURL,
                        WhiteLabelName = userInviteDetail?.WhitelabelName,
                        SupportEmail = $"{_iConfiguration["SupportEmail"]}",
                        Comment = request.Comment,
                        OrderId = order.OrderId,
                        AdminName = string.Concat(userInviteDetail!.InviteUserFirstName, " ", userInviteDetail.InviteUserLastName),
                        OrderLink = _azureCommEmailService.BuildTenantLink(whiteLabelDetailResponse, $"orders/view/{order.UnqGUID}"),
                        TrackingNumber = request.TrackingNumber,
                        Carrier = request.ShippingCarrier
                    };

                    var productDetail = await _iOrderProductItemRepository.Find(x => x.OrderId == order.Id && !x.IsDeleted).Include(p => p.Product).ThenInclude(a => a.Manufacturer).FirstOrDefaultAsync();
                    if (productDetail != null && productDetail.Product != null)
                    {
                        tagNotifications.ProductName = productDetail.Product.Name;
                        if (productDetail.Product.Manufacturer != null)
                        {
                            tagNotifications.ManufacturerName = productDetail.Product.Manufacturer.Name;
                        }
                    }
                    if (provider != null)
                    {
                        tagNotifications.ProviderName = string.Concat(provider.FirstName, " ", provider.LastName);
                    }

                    var templateName = request.OrderFormStatus == OrderFormStatus.SubmittedToManufacturer.GetDisplayName() ? EmailTemplate.OrderSubmittedToManufacturer.ToString() : EmailTemplate.OrderConfirmedbyManufacturer.ToString();

                    var notificationModel = new NotificationModel
                    {
                        TemplateName = templateName,
                        To = provider?.Email,
                        FromEmailAddress = userInviteDetail.SenderEmail,
                        CCEmailAddress = provider!.WhiteLabel.CCEmailAddress,
                        BCCEmailAddress = provider!.WhiteLabel.BCCEmailAddress,
                        ReplyTo = provider!.WhiteLabel.ReplyTo,
                        NotificationTags = tagNotifications
                    };

                    await _azureCommEmailService.SendTemplateEmail(notificationModel);
                }
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.OrderFormUpdateSuccess, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(UpdateOrderFormStatus),
                    null,
                    ex
                );

                return new APIResponse<String>(HttpStatusCode.InternalServerError, APIStatus.Failure, null!, ConstantHelper.UnhandledError, null!);
            }
        }

        public async Task<APIResponse<String>> UpdateOrderShippingDetails(UpdateOrderShippingDetailsRequest request)
        {
            try
            {
                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid(request.Email!);
                if (userInviteDetail.RoleName == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ShippingDetailsErrorCodes.InvalidUser, ConstantHelper.Log_UpdateOrderShippingDetails_InvalidUser, nameof(UpdateOrderShippingDetails), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                var operationPermission = await _iOperationPermissionRepository.FindOneAsync(x => x.OperationName == UserOperationPermissions.UpdateOrderStatus.ToString() && x.WhiteLabelId == userInviteDetail.WhiteLabelId && x.RoleId == userInviteDetail.RoleId && !x.IsDeleted);
                if (operationPermission == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ShippingDetailsErrorCodes.NoPermission, ConstantHelper.Log_UpdateOrderShippingDetails_NoPermission, nameof(UpdateOrderShippingDetails), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.NotValidRequest, null!);
                }

                var order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == request.OrderId);
                if (order == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.ShippingDetailsErrorCodes.OrderNotFound, ConstantHelper.Log_UpdateOrderShippingDetails_OrderNotFound, nameof(UpdateOrderShippingDetails), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Failure, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
                }

                if (order.OrderStatus != OrderFormStatus.ConfirmedByManufacturer.GetDisplayName())
                {
                    LoggingHelper.LogError(ApiErrorCodes.ShippingDetailsErrorCodes.OrderNotConfirmed, ConstantHelper.Log_UpdateOrderShippingDetails_OrderNotConfirmed, nameof(UpdateOrderShippingDetails), userInviteDetail.UserInviteGuid);
                    return new APIResponse<String>(HttpStatusCode.NotFound, APIStatus.Failure, null!, ConstantHelper.OrderConfirmationPending, null!);
                }
                order.ShippingAddress = request.ShippingAddress;
                order.ShippingCarrier = request.ShippingCarrier;
                order.TrackingNumber = request.TrackingNumber;
                order.ShippingSpeed = request.ShippingSpeed;
                order.UpdatedBy = userInviteDetail.UserInviteGuid;
                order.UpdatedOn = DateTime.UtcNow;
                _iOrderRepository.Update(order);
                await _iOrderRepository.SaveChangesAysnc();
                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, ConstantHelper.ShippingDetailUpdateSuccess, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(UpdateOrderShippingDetails),
                    null,
                    ex
                );

                return new APIResponse<String>(HttpStatusCode.InternalServerError, APIStatus.Failure, null!, ConstantHelper.UnhandledError, null!);
            }
        }

        public async Task<APIResponse<DocumentURLResponse>> GetOrderDocument(Guid id, string contentType)
        {
            try
            {
                if (id == Guid.Empty)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderDocument.InvalidId, ConstantHelper.Log_GetOrderDocument_InvalidId, nameof(GetOrderDocument));
                    return new APIResponse<DocumentURLResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.DataNotFound, null!);
                }

                var orderMediaDetails = await _iOrderMediaStorageRepository.Find(x => x.UnqGUID == id && !x.IsDeleted).FirstOrDefaultAsync();
                if (orderMediaDetails == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderDocument.NotFound, ConstantHelper.Log_GetOrderDocument_NotFound, nameof(GetOrderDocument));
                    return new APIResponse<DocumentURLResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.MediaNotFound, null!);
                }

                var mediaSASUrl = _iBlobManager.GetSasUrl(blobPath: orderMediaDetails.DocumentUrl!, forceDownload: contentType == "Attachment" ? true : false);

                if (string.IsNullOrEmpty(mediaSASUrl))
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderDocument.FetchFailed, ConstantHelper.Log_GetOrderDocument_FetchFailed, nameof(GetOrderDocument));
                    return new APIResponse<DocumentURLResponse>(HttpStatusCode.OK, APIStatus.Failure, null!, ConstantHelper.OrderDocumentFetchFailed, null!);
                }

                return new APIResponse<DocumentURLResponse>(HttpStatusCode.OK, APIStatus.Success, new DocumentURLResponse()
                {
                    MediaSASUrl = mediaSASUrl
                }, ConstantHelper.OrderDocumentFetchSuccess, null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.OrderDocument.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(GetOrderDocument),
                    ex: ex
                );

                return new APIResponse<DocumentURLResponse>(HttpStatusCode.InternalServerError, APIStatus.Failure, null!, ConstantHelper.UnhandledError, null!);
            }
        }

        public async Task<APIResponse<string>> DeleteOrderDocument(Guid id, Guid loggedInUserId)
        {
            if (id == Guid.Empty)
            {
                return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Failure, null!, "Data Not Found", null!);
            }

            var orderMediaDetails = await _iOrderMediaStorageRepository.Find(x => x.UnqGUID == id && !x.IsDeleted).FirstOrDefaultAsync();
            if (orderMediaDetails == null)
            {
                return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Failure, null!, "Media not Found.", null!);
            }

            orderMediaDetails.IsDeleted = true;
            orderMediaDetails.UpdatedOn = DateTime.UtcNow;
            orderMediaDetails.UpdatedBy = loggedInUserId;


            _iOrderMediaStorageRepository.Update(orderMediaDetails);
            await _iOrderMediaStorageRepository.SaveChangesAysnc();

            return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Success, null!, "Media deleted successfully.", null!);
        }

        public async Task<APIResponse<string>> CreateOrderForm(OrderFormCreateRequest request)
        {
            try
            {
                var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid();
                if (userInviteDetail.UserInviteGuid == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormErrorCodes.InvalidUser, ConstantHelper.Log_CreateOrderForm_InvalidUser, nameof(CreateOrderForm));
                    return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.NotValidRequest, null!);
                }

                var order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == request.OrderId && !x.IsDeleted);
                if (order == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormErrorCodes.OrderNotFound, ConstantHelper.Log_CreateOrderForm_OrderNotFound, nameof(CreateOrderForm));
                    return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Warning, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
                }

                if (order.IVRStatus != IVRFormStatus.Verified.GetDisplayName() && order.IVRStatus != IVRFormStatus.NA.GetDisplayName())
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFormErrorCodes.IVRNotVerified, ConstantHelper.Log_CreateOrderForm_IVRNotVerified, nameof(CreateOrderForm));
                    return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Warning, null!, ConstantHelper.IVRStatusNotVerified, null!);
                }

                var orderFormIsExist = await _iOrderMediaStorageRepository.AnyAsync(x => x.OrderId == order.Id && !x.IsDeleted && x.DocumentType == DocumentTypes.OrderFormPdf.ToString());
                if (orderFormIsExist)
                {
                    return new APIResponse<string>(HttpStatusCode.OK, APIStatus.Warning, null!, MessageConstantHelper.OrderFormAlreadyExist, null!);
                }

                var provider = await _iProviderRepository.FindOneAsync(x => x.Id == order.ProviderId);
                using (var scope = new TransactionScope(TransactionScopeAsyncFlowOption.Enabled))
                {
                    order.ServiceDate = request.ServiceDate;
                    order.DeliveryDate = request.DeliveryDate;
                    order.ShippingSpeed = request.ShippingSpeed;
                    order.UpdatedBy = userInviteDetail.UserInviteGuid;
                    order.UpdatedOn = DateTime.UtcNow;
                    _iOrderRepository.Update(order);

                    var existingOrderProductItems = await _iOrderProductItemRepository.Find(x => x.OrderId == order.Id && !x.IsDeleted).ToListAsync();
                    var orderProductToAdd = request.ProductItemsRequests?.Where(x => x.OrderProductItemGuid == null).ToList();
                    var requestGuids = request.ProductItemsRequests?.Where(x => x.OrderProductItemGuid != null).Select(x => x.OrderProductItemGuid).ToList() ?? new List<Guid?>();
                    var orderProductToRemove = existingOrderProductItems.Where(x => !requestGuids.Contains(x.UnqGUID)).ToList();
                    var orderProductItemToUpdate = existingOrderProductItems.Where(x => requestGuids.Contains(x.UnqGUID)).ToList();

                    if (orderProductToAdd != null && orderProductToAdd.Any())
                    {
                        foreach (var productItem in orderProductToAdd)
                        {
                            OrderProductItem itemObj = new OrderProductItem();
                            itemObj.UnqGUID = Guid.NewGuid();
                            itemObj.ProductId = productItem.ProductId;
                            itemObj.ProductSizeMappingId = productItem.ProductSizeMappingId;
                            itemObj.Quantity = productItem.Quantity;
                            itemObj.SizeDesc = productItem.SizeDesc;
                            itemObj.SizeUnit = productItem.SizeUnit;
                            itemObj.Price = productItem.Price ?? 0;
                            itemObj.Area = productItem.Area ?? 0;
                            itemObj.NetAmt = productItem.NetAmt;
                            itemObj.DiscountPer = productItem.DiscountPer;
                            itemObj.DiscountAmt = productItem.DiscountAmt;
                            itemObj.GrossAmt = productItem.GrossAmt;
                            itemObj.CreatedBy = userInviteDetail.UserInviteGuid;
                            itemObj.OrderId = order.Id;
                            _iOrderProductItemRepository.Add(itemObj);
                        }
                    }
                    if (orderProductToRemove != null && orderProductToRemove.Any())
                    {
                        foreach (var productItem in orderProductToRemove)
                        {
                            productItem.IsDeleted = true;
                            productItem.UpdatedOn = DateTime.UtcNow;
                            productItem.UpdatedBy = userInviteDetail.UserInviteGuid;
                            _iOrderProductItemRepository.Update(productItem);
                        }
                    }
                    if (orderProductItemToUpdate != null && orderProductItemToUpdate.Any())
                    {
                        foreach (var productItem in orderProductItemToUpdate)
                        {
                            var updatedProductItem = request.ProductItemsRequests?.Where(x => x.OrderProductItemGuid == productItem.UnqGUID).FirstOrDefault();
                            if (updatedProductItem != null)
                            {
                                productItem.UpdatedOn = DateTime.UtcNow;
                                productItem.UpdatedBy = userInviteDetail.UserInviteGuid;
                                productItem.ProductId = updatedProductItem.ProductId;
                                productItem.ProductSizeMappingId = updatedProductItem.ProductSizeMappingId;
                                productItem.Quantity = updatedProductItem.Quantity;
                                productItem.SizeDesc = updatedProductItem.SizeDesc;
                                productItem.SizeUnit = updatedProductItem.SizeUnit;
                                productItem.Price = updatedProductItem.Price ?? 0;
                                productItem.Area = updatedProductItem.Area ?? 0;
                                productItem.NetAmt = updatedProductItem.NetAmt;
                                productItem.DiscountPer = updatedProductItem.DiscountPer;
                                productItem.DiscountAmt = updatedProductItem.DiscountAmt;
                                productItem.GrossAmt = updatedProductItem.GrossAmt;
                                _iOrderProductItemRepository.Update(productItem);
                            }
                        }
                    }

                    OrderHistoryManagement orderHistoryManagement = new OrderHistoryManagement()
                    {
                        UnqGUID = Guid.NewGuid(),
                        Comment = request.Comment,
                        IsEmailSendToAdmin = true,
                        Status = ConstantHelper.Pending,
                        OrderId = order.Id,
                        IsActive = true,
                        HistoryStatement = $"{string.Concat(provider?.FirstName, " ", provider?.LastName)} has submitted Order Form.",
                        CreatedBy = userInviteDetail.UserInviteGuid,
                        CreatedOn = DateTime.UtcNow,
                        IsDeleted = false,
                        IsEmailSendToProvider = false
                    };

                    _iOrderHistoryManagementRepository.Add(orderHistoryManagement);
                    await _iOrderRepository.SaveChangesAysnc();

                    if (request.OrderDocumentRequests != null)
                    {
                        UploadOrderRequest uploadOrderRequest = new UploadOrderRequest()
                        {
                            OrderId = order.Id,
                            FacilityId = request.FacilityGuid,
                            ProviderId = request.ProviderGuid,
                            LoggedInUserDetails = userInviteDetail,
                            OrderDocuments = request.OrderDocumentRequests
                        };
                        await UploadOrderDocuments(uploadOrderRequest);
                    }
                    scope.Complete();
                }

                var adminUsers = await _iUserInvitationRepository.Find(x => x.WhiteLabelId == userInviteDetail.WhiteLabelId && x.IsInvitationAccepted && x.IsActive == true && !x.IsDeleted && x.Role != null && (x.Role.RoleName == UserRoles.Admin.GetDisplayName() || x.Role.RoleName == UserRoles.OrderAdmin.GetDisplayName())).ToListAsync();

                if (adminUsers != null && adminUsers.Count() > 0)
                {
                    NotificationTags tagNotifications = new();
                    var whiteLabelLogoURL = _iBlobManager.GetSasUrl(blobPath: $"{userInviteDetail.WhitelabelGuid}/{userInviteDetail.WhitelabelLogoUrl!}", forceDownload: false);

                    var centralTimeZone = TimeZoneInfo.FindSystemTimeZoneById(ConstantHelper.CentralStandardTime);
                    DateTime updatedOnCentralTime = TimeZoneInfo.ConvertTimeFromUtc(order.UpdatedOn ?? DateTime.UtcNow, centralTimeZone);


                    WhiteLabelDetailResponse whiteLabelDetailResponse = new WhiteLabelDetailResponse()
                    {
                        Domain = provider!.WhiteLabel!.Domain,
                        MainDomain = provider!.WhiteLabel!.MainDomain,
                        TopLevelDomain = provider!.WhiteLabel!.TopLevelDomain,
                    };

                    foreach (var user in adminUsers)
                    {
                        tagNotifications = new()
                        {
                            WhiteLabelLogoURL = whiteLabelLogoURL,
                            WhiteLabelName = userInviteDetail.WhitelabelName,
                            Comment = request.Comment,
                            OrderId = order.OrderId,
                            OrderLink = _azureCommEmailService.BuildTenantLink(whiteLabelDetailResponse, $"orders/view/{order.UnqGUID}"),
                            ProviderName = string.Concat(provider?.FirstName, " ", provider?.LastName),
                            Date = updatedOnCentralTime.ToString(ConstantHelper.DateTimeFormats[2]),
                            SupportEmail = $"{_iConfiguration["SupportEmail"]}",
                        };
                        var notificationModel = new NotificationModel
                        {
                            TemplateName = EmailTemplate.OrderFormSubmitted.ToString(),
                            To = user.Email,
                            FromEmailAddress = userInviteDetail.SenderEmail,
                            CCEmailAddress = provider!.WhiteLabel.CCEmailAddress,
                            BCCEmailAddress = provider!.WhiteLabel.BCCEmailAddress,
                            ReplyTo = provider!.WhiteLabel.ReplyTo,
                            NotificationTags = tagNotifications
                        };

                        await _azureCommEmailService.SendTemplateEmail(notificationModel);
                    }
                }

                return new APIResponse<String>(HttpStatusCode.OK, APIStatus.Success, null!, string.Format(ConstantHelper.Save, "OrderDocument"), null!);
            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(CreateOrderForm),
                    ex: ex
                );

                return new APIResponse<string>(
                    HttpStatusCode.InternalServerError,
                    APIStatus.Failure,
                    null!,
                    ConstantHelper.UnhandledError,
                    null!
                );
            }
        }

        public async Task<APIResponse<bool>> ValidateReorderByGuid(Guid orderGuid)
        {
            var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid();
            var order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == orderGuid && !x.IsDeleted);
            if (order == null)
            {
                return new APIResponse<bool>(HttpStatusCode.NotFound, APIStatus.Warning, false!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
            }

            if (order.WhiteLabelId != userInviteDetail.WhiteLabelId)
            {
                return new APIResponse<bool>(HttpStatusCode.NotFound, APIStatus.Warning, false!, ConstantHelper.NotValidRequest, null!);
            }
            var validateIsOrderConfirmed = await _iOrderRepository.AnyAsync(x => x.EpisodeId == order.EpisodeId && x.OrderStatus == OrderFormStatus.ConfirmedByManufacturer.GetDisplayName() && !x.IsDeleted);
            if (!validateIsOrderConfirmed)
            {
                return new APIResponse<bool>(HttpStatusCode.NotFound, APIStatus.Warning, false!, ConstantHelper.NotValidRequest, null!);
            }
            var reorderList = await _iOrderRepository.FindAsync(x => x.EpisodeId == order.EpisodeId && !x.IsDeleted && x.CreatedOn > DateTime.UtcNow.AddYears(-1));
            if (reorderList != null && reorderList.Count() >= 8)
            {
                return new APIResponse<bool>(HttpStatusCode.OK, APIStatus.Warning, false!, MessageConstantHelper.ReorderLimitReached, null!);
            }
            return new APIResponse<bool>(HttpStatusCode.OK, APIStatus.Success, true!, ConstantHelper.SuccessFullyFetch, null!);
        }

        public async Task<APIResponse<List<OrderHistoryDetails>>> GetOrderHistoryDetails(Guid orderGuid)
        {
            var userInviteDetail = await _iUserEngine.GetRoleAndUserInviteGuid();
            var (isValid, message, order) = await ValidateGetOrderHistoryDetailAsync(orderGuid, userInviteDetail);
            if (!isValid)
            {
                return new APIResponse<List<OrderHistoryDetails>>(HttpStatusCode.OK, APIStatus.Warning, null!, message, null!);
            }

            var orderHistoryList = await GetOrderHistoryDetailsAsync(order.Id);
            return new APIResponse<List<OrderHistoryDetails>>(HttpStatusCode.OK, APIStatus.Success, orderHistoryList, ConstantHelper.SuccessFullyFetch, null!);
        }

        private async Task<long> GetWhiteLabelIdByGuid(Guid? guid)
        {
            var whitelabelObj = await _iWhiteLabelRepository.FindOneAsync(x => x.UnqGUID == guid && x.IsActive && !x.IsDeleted);
            return whitelabelObj?.Id ?? 0;
        }

        private async Task<long> GetProviderIdByGuid(Guid guid)
        {
            var providerObj = await _iProviderRepository.FindOneAsync(x => x.UnqGUID == guid && x.IsActive && !x.IsDeleted);
            return providerObj?.Id ?? 0;
        }

        private async Task<long> GetFacilityIdByGuid(Guid guid)
        {
            var facilityObj = await _iFacilityRepository.FindOneAsync(x => x.UnqGUID == guid && x.IsActive && !x.IsDeleted);
            return facilityObj?.Id ?? 0;
        }

        private string GenerateOrderId(long id, long facilityId, string firstName, string lastName)
        {
            var todayDate = DateTime.UtcNow.ToString(ConstantHelper.DateTimeFormats[0]); //take cfrom consatnt

            return $"ORD-{todayDate}-{firstName.Substring(0, 2).ToUpper()}{lastName.Substring(0, 2).ToUpper()}-FC{facilityId}-{id}";
        }

        private async System.Threading.Tasks.Task<string> CreateOrderFHIR(OrderRequest obj)
        {
            try
            {
                if (obj == null || obj.Id <= 0)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFHIRErrorCodes.InvalidRequest, ConstantHelper.Log_CreateOrderFHIR_InvalidRequest, nameof(CreateOrderFHIR));
                    return string.Empty;
                }

                string organizationFHIRId;
                string facilityFHIRId;
                string practionerFHIRId;
                string patientFHIRId = string.Empty;
                string primaryInsuranceFHIRId = string.Empty;
                string secondaryInsuranceFHIRId = string.Empty;
                string encounterFHIRId = string.Empty;
                string icdPrimaryFHIRId = string.Empty;
                string icdSecondaryFHIRId = string.Empty;
                string procedureFHIRId = string.Empty;
                string productSizeFHIRId = string.Empty;
                string observationFHIRId = string.Empty;
                string conditionFHIRId = string.Empty;
                string serviceFHIRId = string.Empty;
                string chargeItemFHIRId = string.Empty;

                Order orderObj = await _iOrderRepository.Find(a => a.Id == obj.Id).Include(a => a.Facility).ThenInclude(a => a.State).Include(a => a.Provider).FirstOrDefaultAsync();
                obj.OrderDate = orderObj.OrderDate.ToString();

                if (orderObj == null)
                {
                    LoggingHelper.LogError(ApiErrorCodes.OrderFHIRErrorCodes.OrderNotFound, ConstantHelper.Log_CreateOrderFHIR_OrderNotFound, nameof(CreateOrderFHIR));
                    return string.Empty;
                }

                //Organization Resournce
                var orgObj = await _iOrganizationRepository.FindOneAsync(a => a.Id == orderObj.Facility.OrganizationId);
                if (orgObj != null && !string.IsNullOrEmpty(orgObj.OrgFHIRId))
                {
                    organizationFHIRId = orgObj.OrgFHIRId;
                }
                else
                {
                    Resource r = await _FHIRService.CreateOrganization(orgObj);
                    organizationFHIRId = r.Id;
                    orgObj.OrgFHIRId = organizationFHIRId;
                    _iOrganizationRepository.Update(orgObj);
                    await _iOrganizationRepository.SaveChangesAysnc();
                }
                try
                {
                    //Facility as Location Resournce
                    if (!string.IsNullOrEmpty(orderObj.Facility?.FacilityFHIRId))
                    {
                        facilityFHIRId = orderObj.Facility.FacilityFHIRId;
                    }
                    else
                    {
                        var facilityObj = await _iFacilityRepository.FindOneAsync(a => a.Id == orderObj.Facility.Id);
                        Resource r = await _FHIRService.CreateLocation(facilityObj, organizationFHIRId);
                        facilityFHIRId = r.Id;
                        facilityObj.FacilityFHIRId = facilityFHIRId;
                        _iFacilityRepository.Update(facilityObj);
                        await _iFacilityRepository.SaveChangesAysnc();
                    }
                }
                catch (Exception ex)
                {
                    throw new Exception(ex.Message);
                }


                //Patient Resournce
                var patientObj = await _iPatientRepository.Find(a => a.FirstName == obj.PatientFirstName && a.LastName == obj.PatientLastName && a.BirthDate == obj.PatientDOB && a.Facility.UnqGUID == obj.FacilityId).Include(a => a.Facility).FirstOrDefaultAsync();
                if (patientObj != null && !string.IsNullOrEmpty(patientObj.PatientFHIRId))
                {
                    patientFHIRId = patientObj.PatientFHIRId;
                }
                else
                {
                    long whitelabelId = await GetWhiteLabelIdByGuid(obj.WhiteLabelId);
                    Resource r = await _FHIRService.CreatePatientAsync(obj);
                    patientFHIRId = r.Id;
                    WoundcarePriorAuth.Data.DBModels.Patient patient = new WoundcarePriorAuth.Data.DBModels.Patient();
                    patient.WhiteLabelId = whitelabelId;
                    patient.UnqGUID = Guid.NewGuid();
                    patient.FirstName = obj.PatientFirstName;
                    patient.LastName = obj.PatientLastName;
                    patient.BirthDate = obj.PatientDOB;
                    patient.FacilityId = orderObj.FacilityId;
                    patient.PatientFHIRId = patientFHIRId;
                    patient.CreatedBy = obj.LoggedInUserGuid;
                    _iPatientRepository.Add(patient);
                    await _iPatientRepository.SaveChangesAysnc();
                }

                //Provider Resournce
                if (!string.IsNullOrEmpty(orderObj.Provider?.ProviderFHIRId))
                {
                    practionerFHIRId = orderObj.Provider?.ProviderFHIRId;
                }
                else
                {
                    Resource r = await _FHIRService.CreatePractitionerAsync(orderObj.Provider);
                    practionerFHIRId = r.Id;
                    orderObj.Provider.ProviderFHIRId = practionerFHIRId;
                    _iProviderRepository.Update(orderObj.Provider);
                    await _iProviderRepository.SaveChangesAysnc();
                }

                //Insurance Resournce
                if (obj.PrimaryInsurance != null)
                {
                    Resource r = await _FHIRService.CreateCoverage(patientFHIRId, organizationFHIRId, obj.PrimaryInsurance, "Primary");
                    primaryInsuranceFHIRId = r.Id;
                }
                if (obj.SecondaryInsurance != null && !string.IsNullOrEmpty(obj.SecondaryInsurance.subscriber))
                {
                    Resource r = await _FHIRService.CreateCoverage(patientFHIRId, organizationFHIRId, obj.SecondaryInsurance, "Secondary");
                    secondaryInsuranceFHIRId = r.Id;
                }

                //Encounter Resournce
                if (!string.IsNullOrEmpty(patientFHIRId) && string.IsNullOrEmpty(encounterFHIRId))
                {
                    Resource r = await _FHIRService.CreateEncounterAsync(patientFHIRId, practionerFHIRId, organizationFHIRId, facilityFHIRId);
                    encounterFHIRId = r.Id;
                }

                //Primary ICD and Secondary ICD Resournce
                var icdPrimary = await _iICD10CodeRepository.FindOneAsync(a => a.Id == (!String.IsNullOrEmpty(obj.wound.icd10Primary) ? long.Parse(obj.wound.icd10Primary) : null));
                var icdSecondary = await _iChronicUlcerCodeRepository.FindOneAsync(a => a.Id == (!String.IsNullOrEmpty(obj.wound.icd10Secondary) ? long.Parse(obj.wound.icd10Secondary) : null));
                if (icdPrimary != null && icdSecondary != null && string.IsNullOrEmpty(conditionFHIRId))
                {
                    Resource r = await _FHIRService.CreateConditionAsync(patientFHIRId, encounterFHIRId, icdPrimary.Id.ToString(), icdPrimary.Name, icdPrimary.Label, icdSecondary.Id.ToString(), icdSecondary.Name, icdSecondary.Label);
                    conditionFHIRId = r.Id;
                }

                //CPT Resournce
                List<String> cptListMain = new List<String>();
                List<String> cptListAdditional = new List<String>();

                if (obj.wound.cptCodes.cpt_1)
                    cptListMain.Add("15271");
                if (obj.wound.cptCodes.cpt_2)
                    cptListMain.Add("15272");
                if (obj.wound.cptCodes.cpt_3)
                    cptListMain.Add("15273");
                if (obj.wound.cptCodes.cpt_4)
                    cptListMain.Add("15274");
                if (obj.wound.cptCodes.cpt_5)
                    cptListMain.Add("15275");
                if (obj.wound.cptCodes.cpt_6)
                    cptListMain.Add("15276");
                if (obj.wound.cptCodes.cpt_7)
                    cptListMain.Add("15277");
                if (obj.wound.cptCodes.cpt_8)
                    cptListMain.Add("15278");

                if (!String.IsNullOrEmpty(obj.wound.cptCodes.Additional))
                {
                    List<string> additionalcpt = obj.wound.cptCodes.Additional.Split(',').ToList<string>();
                    cptListAdditional.AddRange(additionalcpt);
                }

                //Device Resource
                foreach (var item in obj.OrderProductItems)
                {
                    var productObj = await _iProductRepository.Find(a => a.Id == item.ProductId).Include(a => a.ProductSizeMappings).Include(a => a.Manufacturer).FirstOrDefaultAsync();
                    if (productObj != null)
                    {
                        var productSizeMapping = productObj.ProductSizeMappings.Where(a => a.Id == item.ProductSizeMappingId).FirstOrDefault();
                        if (productSizeMapping != null && !String.IsNullOrEmpty(productSizeMapping.productSizeFHIRId))
                        {
                            productSizeFHIRId = productSizeMapping.productSizeFHIRId;
                        }
                        else
                        {
                            Resource r = await _FHIRService.CreateDeviceAsync(productObj, productSizeMapping, item.Price, patientFHIRId);
                            productSizeFHIRId = r.Id;
                            productSizeMapping.productSizeFHIRId += r.Id;
                            _iProductSizeMappingRepository.Update(productSizeMapping);
                            await _iProductSizeMappingRepository.SaveChangesAysnc();
                        }

                        var orderProductObj = await _iOrderProductItemRepository.Find(a => a.OrderId == obj.Id && a.ProductSizeMappingId == item.ProductSizeMappingId).FirstOrDefaultAsync();
                        if (orderProductObj != null)
                        {
                            Resource cir = await _FHIRService.CreateChargeItemAsync(orderProductObj, patientFHIRId, encounterFHIRId, practionerFHIRId, procedureFHIRId);
                            orderProductObj.ProductItemFHIRId = cir.Id;
                            _iOrderProductItemRepository.Update(orderProductObj);
                            await _iOrderProductItemRepository.SaveChangesAysnc();
                        }
                    }
                }

                if (cptListMain.Count > 0 && string.IsNullOrEmpty(procedureFHIRId))
                {
                    Resource r = await _FHIRService.CreateProcedureAsync(patientFHIRId, encounterFHIRId, practionerFHIRId, cptListMain, cptListAdditional, "", "", ""); //Pending to pass deviceid(Product)
                    procedureFHIRId = r.Id;
                }

                //Clinical detail Resournce
                if (string.IsNullOrEmpty(observationFHIRId))
                {
                    Resource cr = await _FHIRService.CreateObservationAsync(obj, patientFHIRId, encounterFHIRId, practionerFHIRId);
                    observationFHIRId = cr.Id;
                }

                //Service request Resource
                if (string.IsNullOrEmpty(serviceFHIRId))
                {
                    Resource sr = await _FHIRService.CreateServiceRequestAsync(patientFHIRId, encounterFHIRId, practionerFHIRId, facilityFHIRId, orderObj.OrderId, conditionFHIRId, observationFHIRId, procedureFHIRId, primaryInsuranceFHIRId, secondaryInsuranceFHIRId, chargeItemFHIRId);
                    serviceFHIRId = sr.Id;

                    orderObj.serviceFHIRId = serviceFHIRId;
                    _iOrderRepository.Update(orderObj);
                    await _iOrderRepository.SaveChangesAysnc();
                }

                return serviceFHIRId;

            }
            catch (Exception ex)
            {
                LoggingHelper.LogError(
                    ApiErrorCodes.UnhandledException,
                    ConstantHelper.UnhandledError,
                    nameof(CreateOrderFHIR),
                    ex: ex
                );

                return string.Empty;
            }
        }
        private async Task<List<OperationPermission>> GetUserOperationPermissions(long? whitelabelId, long? roleId)
        {
            return await _iOperationPermissionRepository.Find(x => x.WhiteLabelId == whitelabelId && x.RoleId == roleId && !x.IsDeleted).ToListAsync();
        }

        private string GenerateReOrderId(long id, long facilityId, string firstName, string lastName, int reorderCount)
        {
            var todayDate = DateTime.UtcNow.ToString(ConstantHelper.DateTimeFormats[0]);

            return $"ORD-{todayDate}-{firstName.Substring(0, 2).ToUpper()}{lastName.Substring(0, 2).ToUpper()}-FC{facilityId}-{id}-R{reorderCount.ToString("D2")}";
        }

        private async System.Threading.Tasks.Task UploadReOrderDocuments(UploadOrderRequest request, long previousOrderId)
        {
            var orderList = await _iOrderMediaStorageRepository.Find(x => x.OrderId == previousOrderId && !x.IsDeleted && (x.DocumentType == DocumentTypes.InsuranceCard.ToString() || x.DocumentType == DocumentTypes.IVRFormPdf.ToString())).ToListAsync();
            if (orderList != null && orderList.Any())
            {
                if (request.LoggedInUserDetails == null || request.OrderId <= 0)
                {
                    return;
                }
                var roleName = request?.LoggedInUserDetails?.RoleName;
                Guid providerOrganizationId = Guid.Empty;
                var whiteLabelGuid = request?.LoggedInUserDetails?.WhitelabelGuid;
                if ((roleName == UserRoles.HealthcareProvider.GetDisplayName() || roleName == UserRoles.OfficeManager.GetDisplayName()) && request.ProviderId != Guid.Empty)
                {
                    providerOrganizationId = await _iProviderRepository.Find(x => x.UnqGUID == request.ProviderId && x.IsActive && !x.IsDeleted
                    && x.UserRole != null && x.UserRole.IsActive && !x.UserRole.IsDeleted
                    && x.UserRole.Organization != null && x.UserRole.Organization.IsActive && !x.UserRole.Organization.IsDeleted)
                                                                 .Include(p => p.UserRole)
                                                                     .ThenInclude(ur => ur.Organization)
                                                                 .Select(p => p.UserRole.Organization.UnqGUID)
                                                                 .FirstOrDefaultAsync();
                }

                var uploadTasks = orderList.Select(async doc =>
                {
                    var storage = new OrderMediaStorage
                    {
                        UnqGUID = Guid.NewGuid(),
                        OrderId = (long)request!.OrderId!,
                        CreatedBy = request.LoggedInUserDetails!.UserInviteGuid,
                        DocumentType = doc.DocumentType,
                        DocumentName = doc.DocumentName,
                        DocumentExtention = Path.GetExtension(doc.DocumentName),
                        DocumentSize = doc.DocumentSize,
                    };
                    string filePath =
                            (roleName == UserRoles.HealthcareProvider.GetDisplayName() ||
                            roleName == UserRoles.OfficeManager.GetDisplayName())
                            ? $"{whiteLabelGuid}/{providerOrganizationId}/{request.FacilityId}/Orders/{request!.OrderId}/{doc.DocumentType}/{storage.UnqGUID}_{doc.DocumentName}"
                            : $"{whiteLabelGuid}/Orders/{request.OrderId}/{doc.DocumentType}/{storage.UnqGUID}_{doc.DocumentName}";

                    var response = await _iBlobManager.CopyBlobAsync(doc.DocumentUrl!, filePath);

                    if (response != null)
                        storage.DocumentUrl = filePath;

                    return storage;
                }).ToList();

                var uploadedItems = await System.Threading.Tasks.Task.WhenAll(uploadTasks);

                _iOrderMediaStorageRepository.AddRangeAsync(uploadedItems);
                await _iOrderMediaStorageRepository.SaveChangesAysnc();
            }
        }

        private async Task<(bool, string, Order)> ValidateGetOrderHistoryDetailAsync(Guid orderGuid, InviteUserDetails user)
        {
            if (user.UserInviteGuid == null || user.RoleId == null)
            {
                return (false, ConstantHelper.NotValidRequest, null!);
            }

            var order = await _iOrderRepository.FindOneAsync(x => x.UnqGUID == orderGuid && !x.IsDeleted);
            if (order == null)
            {
                return (false, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Order), null!);
            }

            if (order.WhiteLabelId != user.WhiteLabelId)
            {
                return (false, ConstantHelper.NotValidRequest, null!);
            }

            return (true, null, order)!; // ✅ Valid
        }

        private async Task<List<OrderHistoryDetails>> GetOrderHistoryDetailsAsync(long orderId)
        {
            var orderhistory = await _iOrderHistoryManagementRepository.Find(x => x.OrderId == orderId && x.IsDeleted == false).ToListAsync();
            if (orderhistory == null)
            {
                return null!;
            }

            var userIds = orderhistory.Where(h => h.CreatedBy != null).Select(h => h.CreatedBy).Distinct().ToList();
            var users = await _iUserInvitationRepository.Find(u => userIds.Contains(u.UnqGUID) && !u.IsDeleted).Select(u => new
            {
                u.UnqGUID,
                FullName = u.FirstName + " " + u.LastName
            }).ToListAsync();

            var orderHistoryList = orderhistory.Select(history =>
            {
                var user = users?.FirstOrDefault(u => u.UnqGUID == history.CreatedBy);

                return new OrderHistoryDetails
                {
                    UnqGUID = history.UnqGUID,
                    Comment = history.HistoryStatement,
                    CreatedOn = history.CreatedOn,
                    Status = history.Status,
                    CreatedBy = user?.FullName
                };
            }).ToList();

            return orderHistoryList;
        }

        private async Task<(Order order, bool isReorderValid, List<Order> reorders, string message)> ValidateAndPrepareReorderAsync(Guid? orderGuid, Guid? episodeId)
        {
            if (orderGuid == null || episodeId == null)
            {
                return (null!, false, null!, string.Format(ConstantHelper.DataNotFound, ConstantHelper.Whitelabel));
            }
            // 1. Validate original order
            var orderObj = await _iOrderRepository.FindOneAsync(x => x.EpisodeId == episodeId && x.UnqGUID == orderGuid && x.OrderStatus == OrderFormStatus.ConfirmedByManufacturer.GetDisplayName());

            if (orderObj == null)
            {
                return (null!, false, null!, ConstantHelper.NotValidRequest);
            }

            // 2. Validate reorder limit (last 1 year)
            var reorderList = await _iOrderRepository.Find(x => x.EpisodeId == episodeId && !x.IsDeleted).OrderBy(x => x.Id).ToListAsync();

            if (reorderList.Count(x => x.CreatedOn > DateTime.UtcNow.AddYears(-1)) > 8)
            {
                return (null!, false, null!, MessageConstantHelper.ReorderLimitReached);
            }

            return (orderObj, true, reorderList, null)!;
        }

        /// <summary>
        /// Represents the result of order validation
        /// </summary>
        private class OrderValidationResult
        {
            public bool IsValid { get; private set; }
            public string ErrorMessage { get; private set; } = string.Empty;
            public (long whiteLabelId, long providerId, long facilityId) ValidationData { get; private set; }

            private OrderValidationResult() { }

            public static OrderValidationResult Valid((long, long, long) data)
            {
                return new OrderValidationResult
                {
                    IsValid = true,
                    ValidationData = data
                };
            }

            public static OrderValidationResult Invalid(string errorMessage)
            {
                return new OrderValidationResult
                {
                    IsValid = false,
                    ErrorMessage = errorMessage
                };
            }
        }
    }
}
