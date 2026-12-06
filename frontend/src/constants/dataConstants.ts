// -----------------------------------------------------------------------------
// Common API Status Constants
// -----------------------------------------------------------------------------
const APIStatus = {
  Success: "Success",
  Failure: "Failure",
  Warning: "Warning",
};

// -----------------------------------------------------------------------------
// Role Configurations (Using Role Names)
// -----------------------------------------------------------------------------
const roleConfig = {
  // Roles that require extra user fields (Title, NPI, etc.)
  rolesRequiringTitle: ["Healthcare Provider"],

  // Role name for Office Manager
  officeManagerRoleName: "",

  // Roles that should HIDE Organization / Facility fields
  rolesWithoutOrgFacility: ["Healthcare Provider", "Office Manager"],
};
const dateFormat = {
  dateFormatWithTime: "MMM DD, YYYY, HH:mm",
  dateFormatWithoutTime: "MMM DD, YYYY",
  centralAmericaTimeZone: "America/Chicago",
  dateFormat: "YYYY-MM-DD",
  dateFormatUSFormat: "MM/DD/YYYY",
};

const STATUS_LIST = [
  { value: "", label: "Please select status" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

// Unified Export
const dataConstant = {
  APIStatus,
  ...roleConfig,
  dateFormat,
  STATUS_LIST,
  roles: {
    OfficeManager: "Office Manager",
    admin: "Admin",
    orderAdmin: "Order Admin",
    HealthcareProvider: "Healthcare Provider",
  },
  documentUpload: {
    InsuranceCardDocType: "InsuranceCard",
    IVRClinicalDocType: "Clinical",
    IVRDemographicDocType: "Demographics",
    AdminIVRDocType: "IVR",
    AdminOrderDocType: "Order",
    ProviderIVRFormPDFDocType: "IVRFormPdf",
    ProviderOrderFormPDFDocType: "OrderFormPdf",
    InsuranceCardUploadMaxFileUploadLimit: 2,
    IVRClinicalDocumentMaxFileUploadLimit: 10,
    IVRDemographicDocumentMaxFileUploadLimit: 10,
    AdminIVRDocumentMaxFileUploadLimit: 10,
    AdminOrderDocumentMaxFileUploadLimit: 10,
  },
  deliveryDateValue: "choose_delivery_date",
  standardTwoDayValue: "standard_2_day",
};

export default dataConstant;
