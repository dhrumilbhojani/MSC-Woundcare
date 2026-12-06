const API_URL = import.meta.env.VITE_APP_APIURL;

const urlConstant = {
  User: {
    GetUserList: `${API_URL}User/GetUserInvitationList`,
    AddUser: `${API_URL}User/InviteUser`,
    UpdateUser: `${API_URL}User/UpdateInviteUser`,
    GetInviteUserById: `${API_URL}User/GetInviteUserById`,
    GetUserMasterDropdowns: `${API_URL}User/InviteUserDropdowns`,
    GetUserGridCount: `${API_URL}User/GetInviteUserGridCount`,
    DeleteUser: `${API_URL}User/DeleteInviteUser`,
    GetLoggedInUserDetails: `${API_URL}User/GetLoggedInUserDetail`,
    GetRoleWiseUserMenus: `${API_URL}User/GetRoleWiseUserMenus`,
    GetUserOperationPermissions: `${API_URL}User/GetUserOperationPermissions`,
    AcceptInvitation: `${API_URL}User/AcceptUserInvitation`,
    ResendUserInvitation: `${API_URL}User/ResendUserInvitation`,
  },
  Order: {
    GetFacilityList: `${API_URL}Order/GetFacilityListByOrganisationId`,
    GetProviderList: `${API_URL}Provider/GetProviderListByWhitelabelId`,
    GetFacilitiesByProvider: `${API_URL}Facility/GetFacilityListByHealthcareProviderId`,
    GetWoundType: `${API_URL}Woundtype/GetWoundtypeListByWhitelabelId`,
    GetICDPrimaryCodeListByWoundType: `${API_URL}Woundtype/GetICDCodeListByWoundtype`,
    GetICDSecondaryCodeListByWoundType: `${API_URL}Woundtype/GetChronicUlcerCodeListByWoundtype`,
    GetClinicalFieldList: `${API_URL}FieldValueDetail/GetFieldValueList`, // this api for Laterality, Severity, Encounter
    GetBodyRegionList: `${API_URL}BodyRegion/GetBodyRegionListByWhitelabelId`,
    GetProductListByProviderId: `${API_URL}Product/GetProductListByProviderId`,
    GetInsuranceListByWhiteLabelId: `${API_URL}Insurance/GetInsuranceListByWhitelabelId`,
    GetOrderList: `${API_URL}Order/GetOrderList`,
    CreateOrder: `${API_URL}Order/CreateOrder`,
    GetOrderDashboardCount: `${API_URL}Order/GetOrderDashboardCount`,
    GetOrderDetailByGuid: `${API_URL}Order/GetOrderDetailByGuid`,
    UpdateIVRStatus: `${API_URL}Order/UpdateIVRStatus`,
    UpdateOrderFormStatus: `${API_URL}Order/UpdateOrderFormStatus`,
    UpdateOrderShippingDetails: `${API_URL}Order/UpdateOrderShippingDetails`,
    DownloadDocuments: `${API_URL}Order/DownloadDocuments`,
    GetOrderDocument: `${API_URL}Order/GetOrderDocument`,
    DeleteOrderDocument: `${API_URL}Order/DeleteOrderDocument`,
    UploadOrderDocument: `${API_URL}Order/UploadDocument`,
    CreateOrderForm: `${API_URL}Order/CreateOrderForm`,
    ValidateReorderByGuid: `${API_URL}Order/ValidateReorderByGuid`,
    OrderHistoryDetail: `${API_URL}Order/GetOrderHistoryDetails`,
  },
  blob: {
    getSas: `${API_URL}Blob/GetSas`,
    getBase64Url: `${API_URL}Blob/GetBase64String`,
  },
  helpSupportNotification: {
    CreateHelpSupportNotification: `${API_URL}User/HelpSupportNotification`,
  },
};

export default urlConstant;
