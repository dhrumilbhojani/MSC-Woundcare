// ------------------ Reusable Field Types ------------------
export type Phone = string;
export type Email = string;
export type DateString = string;
export type ID = string;

// Could also be Enums if values are fixed
export type Gender = "male" | "female" | "other" | "unknown" | "" | null;

// File Upload
export interface UploadedDocument {
  file: File;
}

export interface DocumentItem {
  id?: string;
  file: File;
  name: string;
  uploadedBy: string;
  uploadedOn: string;
  type?: string;
  documentType?: string;
  roleName?: string;
  documentPath? : string;
}

// ------------------ Provider & Facility ------------------
export interface ProviderInfo {
  providerId: ID;
  facilityId: ID;
  // Additional fields returned from API
  providerName?: string;
  facilityName?: string;
  facilityPhoneNo?: string;
  address?: string;
  physicianNPI?: string;
  providerEmail?: string;
  providerTitle?: string;
  facilityContactPhoneNo?: string;
  facilityContactName?: string;
  salesRep?: string;
}

// ------------------ Patient ------------------
export interface PatientInfo {
  firstName: string;
  lastName: string;
  dob: DateString;
  gender: Gender;
  address: string;
  phone: Phone;
  email: Email;
}

// ------------------ Service & Shipping ------------------
export interface ServiceInfo {
  expectedServiceDate?: DateString;
  shippingSpeed?: string;
  deliveryDate?: DateString; // For order submission
  expectedDeliveryDate?: DateString; // For order details API
  shippingCarrier?: string;
  trackingNumber?: string;
  shippingAddress?: string;
}

// ------------------ Insurance ------------------
export interface InsuranceBase {
  subscriber: boolean;
  insuranceId: number | null;
  memberId: string;
  insuranceText?: string;
  payerPhone: Phone;
  subscriberName: string;
  relationshipToPatient: string;
  subscriberPhone: Phone;
  planType: string;
  physicianStatus: string;
}

export interface PrimaryInsurance extends InsuranceBase {
  hasSecondaryInsurance: boolean;
}

export interface SecondaryInsurance extends InsuranceBase {}

// ------------------ Patient Details ------------------
export interface PatientDetails {
  providerInfo: ProviderInfo;
  patient: PatientInfo;
  insuranceDoc?: DocumentItem[];
  serviceInfo: ServiceInfo;
  primaryInsurance?: PrimaryInsurance;
  secondaryInsurance?: SecondaryInsurance | null;
}

// ------------------ Wound ------------------
export interface WoundInfo {
  type: number | null;
  woundTypeText?: string;
  bodyRegion: number | null;
  bodyRegionText?: string;
  regionGroup?: string;
  laterality: number | null;
  lateralityText?: string;
  stage: number | null;
  stageText?: string;
  encounterType: number | null;
  encounterTypeText?: string;
  mechanism?: number | null;
  mechanismText?: string;
  complicationType?: number | null;
  complicationTypeText?: string;
  venous?: number | null;
  venousText?: string;
  diabetesType?: number | null;
  diabetesTypeText?: string;

  length: number | null;
  width: number | null;
  depth: number | null;
  area: number | null;

  cptCodes: {
    cpt_1: boolean;
    cpt_2: boolean;
    cpt_3: boolean;
    cpt_4: boolean;
    cpt_5: boolean;
    cpt_6: boolean;
    cpt_7: boolean;
    cpt_8: boolean;
    additional?: string;
  };

  icd10Primary: number | null;
  icd10Secondary?: number | null;
  icd10PrimaryText?: string;
  icd10SecondaryText?: string;
  dateOfDiagnosis: DateString;
}

// ------------------ Therapy History ------------------
export interface ConservativeTherapy {
  startDate: DateString;
  endDate: DateString;
  confirmConservativeTherapy: boolean;
  confirmNpwtTherapy: boolean;
  confirmAdjunctiveTherapy: boolean;
}

// ------------------ Application History ------------------
export interface ApplicationHistory {
  firstApplicationDate: DateString;
  applicationNumber: number | null;
}

// ------------------ Facility Info ------------------
export interface FacilityInfo {
  placeOfService: string;
  medicarePartBAuthorized: boolean;
  medicareDaysInFacility: number | null;
  hospicePatientInHospice: boolean;
  hospiceFamilyConsent: boolean;
  hospiceClinicallyNecessary: boolean;
  medicarePartAStay: boolean;
  postOpGlobalPeriod: boolean;
  previousSurgeryCpt?: string;
  previousSurgeryDate?: DateString;
}

// ------------------ Wound Details Combined ------------------
export interface WoundDetails {
  wound: WoundInfo;
  therapy: ConservativeTherapy;
  applicationHistory: ApplicationHistory;
  facility: FacilityInfo;
}

// ------------------ Product CART ITEM ------------------
export interface CartItem {
  productId: number;
  productName: string;
  qCode: string;
  nationalASP: number;
  manufactureName: string;
  discountRate: number;
  discountPrice: number;

  mueLimit?: number; // From API

  size: {
    id: number;
    label: string;
    productSizeMappingUnqGUID?: string;
    area: number;
    price: number;
    length?: number;
    width?: number;
    sizeUnit?: string;
    discSize?: number;
    mmValue?: number;
  };

  quantity: number;
  itemTotal: number;
  grossAmount?: number | null; // From API
}

//------------------- IVR -----------------------------------
export interface IVRDetails {
  clinicalDocs: DocumentItem[];
  demographicDocs: DocumentItem[];
  ivrFormPdf: DocumentItem[];
  orderFormPdf: DocumentItem[];
}

// ------------------ Final Order Structure ------------------
export interface OrderData {
  patient: PatientDetails;
  wound?: WoundDetails;
  cart: CartItem[];
  ivr: IVRDetails;
  orderImages?: ApiOrderImage[];
  createdBy?: string;
  createdOn?: DateString;
  orderId?: string;
  ivrStatus?: string;
  orderStatus?: string;
  episodeId?: string;
}

// ------------------ User Details ------------------
export interface UserDetail {
  domainName: string;
  email: string;
  firstName: string;
  inviteUserGuid: string;
  lastName: string;
  organizationId: number;
  phoneNumber: string;
  roleName: string;
  userGuid: string;
  whiteLabelGuid: string;
}

// ------------------ roleRightsPermissions Details ------------------
export interface roleRightsPermissions {
  createOrder: boolean;
  deleteUser: boolean;
  discountPriceVisible: boolean;
  discountRateVisible: boolean;
  editUser: boolean;
  inviteUser: boolean;
  orderPriceVisible: boolean;
  reorder: boolean;
  resendUserInvitation: boolean;
  subTotalPriceVisible: boolean;
  totalPriceVisible: boolean;
  updateOrderStatus: boolean;
  viewOrder: boolean;
  viewUser: boolean;
}

// ------------------ IVRStatus Update payload ------------------
export interface IVRStatusRequest {
  orderId: string;
  ivrStatus: string;
  email?: string;
  comment?: string;
  isEmailSentToProvider?: boolean;
}
// ------------------ Order Status Update payload ------------------
export interface UpdateOrderStatusRequest {
  orderId: string;
  orderFormStatus: string;
  email?: string;
  comment?: string;
  isEmailSentToProvider?: boolean;
  shippingCarrier?: string;
  shippingAddress?: string;
  shippingSpeed?: string;
  trackingNumber?: string;
}

// ------------------ Order Shipping Detail Update payload ------------------
export interface UpdateShippingDetailsRequest {
  orderId: string;
  email?: string;
  shippingCarrier?: string;
  shippingAddress?: string;
  shippingSpeed?: string;
  trackingNumber?: string;
}

//------------------------Order Image
export interface ApiOrderImage {
  id: number;
  documentName: string;
  documentURL: string;
  unqGUID: string;
  createdOn: string;
  createdBy: string;
  documentType: string;
  roleName?: string;
  documentPath?: string;
}

export type DocumentType =
  | "InsuranceCard"
  | "Clinical"
  | "Demographics"
  | "IVRFormPdf"
  | null;

export interface UiDocument {
  id: number;
  name: string;
  url: string;
  type: DocumentType;
  unqGUID: string;
  uploadedOn: string;
}

export interface GetDocument {
  mediaSASUrl?: string;
}

export interface IVRPdfData {
  representativeName: string;
  physicianName: string;
  practiceName: string;
  physicianPTAN: string;
  practicePTAN: string;
  physicianNPI: string;
  practiceNPI: string;
  taxId: string;
  ofcContactName: string;
  ofcContactEmail: string;

  patientName: string;
  patientDOB: string;

  primaryInsurance: string;
  primaryMemberId: string;
  secondaryInsurance: string;
  secondaryMemberId: string;

  copyAttached: string;
  placeOfService: string;
  nursingHome: string;
  facilityNumber: string;
  postPeriod: string;

  listCPT: string;
  surgeryDate: string;
  procedureDate: string;

  graftRequested: string;
  woundLocation: string;
  length: string;
  width: string;
  total: string;

  ICD10: string;
  CPT: string;
  hcpcs: string;
}

export interface OrderFormPdfData {
  patientId: string;
  orderEmail: string;
  companyFacility: string;
  saleRep: string;
  title: string;
  address: string;
  shippingSpeed: string;
  shippingInfo: string;
  contactName: string;
  contactPhone: string;
  notes: string;
  productName?: string;
  facilityContactPhoneNo?: string;
  facilityContactName?: string;
  productItem: any[];
  deliveryDate?: string;
}

export interface SasResponse {
  sasUrl: string;
}

export type SelectedOrderProduct = {
  unqGUID: string;
  id: number;
  productDescription: string;
  name: string;
  qCode: string;
  manufacturerName: string;
  salesRep: string;
  selectedOrderProductSizeDetails: OrderProductSizeDetail[];
};

export type OrderProductSizeDetail = {
  unqGUID: string;
  id: number;
  width: number | null;
  length: number | null;
  mmValue: number | null;
  sizeUnit: string;
  discSize: number | null;
};
