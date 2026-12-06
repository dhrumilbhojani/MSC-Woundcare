// ===============================================
// TYPES
// ===============================================
export interface ApiResponse<T = any> {
  statusCode: number;
  status: string;
  message: string;
  data: T | null;
  title?: string | null;
}
export interface Provider {
  name: string;
  unqGUID: string;
  email?: string;
  physicianNPI?: string;
  salesRep?: string;
  orgName?: string;
  physicanPTAN?: string;
  ptan?: string;
  taxID?: string;
  npiNumber?: string;
}
export interface Facility {
  id: number;
  name: string;
  unqGUID: string;
  address?: string;
  phoneNumber?: string;
  facilityContactEmail?: string;
  facilityContactName?: string;
}
export interface WoundType {
  id: number;
  name: string;
  unqGUID: string;
}
export interface BodyRegion {
  id: number;
  region: string;
  regionGroup: string;
  isMidline: boolean;
  unqGUID: string;
}
export interface ClinicalField {
  id: number;
  woundTypeId: number;
  fieldName: string; // e.g. "Laterality", "EncounterType", "StageSeverity"
  valueDesc: string;
  unqGUID: string;
}
// ---------- Product Data -----------------------
export interface ProductSize {
  id: number;
  unqGUID: string;
  productId: number;
  sizeUnit: string; // e.g. "Inches"
  length: number;
  width: number;
  mmValue: number;
  discSize: number;
  isDeleted: boolean;
  isActive: boolean;
  createdBy: string | null;
  createdOn: string | null;
  updatedBy: string | null;
  updatedOn: string | null;
}
export interface Product {
  id: number;
  name: string;
  unqGUID: string;
  qCode: string; // Medicare HCPCS
  productDescription: string;
  nationalASP: number; // Average Sales Price
  mueLimit: number; // Maximum Units Allowed
  manufactureName: string;
  discountRate: number;
  discountPrice: number;
  productSize: ProductSize[];
}
// ---------- ICD10 code Data -----------------------
export interface ICD10Code {
  id: number;
  name: string;
  label: string;
  unqGUID: string;
}

// ---------- Insurance Data -----------------------
export interface Insurance {
  id: number;
  name: string;
  unqGUID: string;
  phoneNo?: string;
}

// ---------- Document Data -----------------------
export interface DownloadOrderDocumentsPayload {
  orderId: string;
  docType: string;
}

export const EDIT_DISABLED_FIELDS = [
  "patient.providerInfo.providerId",
  "patient.patient.firstName",
  "patient.patient.lastName",
  "patient.patient.dob",
  "patient.patient.gender",
  "patient.patient.address",
  "patient.patient.email",
  "patient.patient.phone",
  "patient.primaryInsurance.subscriber",
  "patient.primaryInsurance.insuranceId",
  "patient.primaryInsurance.memberId",
  "patient.primaryInsurance.payerPhone",
  "patient.primaryInsurance.subscriberName",
  "patient.primaryInsurance.relationshipToPatient",
  "patient.primaryInsurance.planType",
  "patient.primaryInsurance.subscriberPhone",
  "patient.primaryInsurance.physicianStatus",
  "patient.primaryInsurance.hasSecondaryInsurance",
  "patient.secondaryInsurance.subscriber",
  "patient.secondaryInsurance.insuranceId",
  "patient.secondaryInsurance.memberId",
  "patient.secondaryInsurance.payerPhone",
  "patient.secondaryInsurance.subscriberName",
  "patient.secondaryInsurance.relationshipToPatient",
  "patient.secondaryInsurance.subscriberPhone",
  "patient.secondaryInsurance.planType",
  "patient.secondaryInsurance.physicianStatus",
  "wound.wound.type",
  "wound.wound.bodyRegion",
  "wound.wound.regionGroup",
  "wound.wound.laterality",
  "wound.wound.stage",
  "wound.wound.encounterType",
  "wound.wound.mechanism",
  "wound.wound.complicationType",
  "wound.wound.venous",
  "wound.wound.diabetesType",
  "wound.wound.area",
  "wound.wound.cptCodes.additional",
  "wound.wound.icd10Primary",
  "wound.wound.icd10Secondary",
  "wound.wound.dateOfDiagnosis",
  "wound.therapy.startDate",
  "wound.therapy.endDate",
  "wound.therapy.confirmConservativeTherapy",
  "wound.therapy.confirmAdjunctiveTherapy",
  "wound.applicationHistory.firstApplicationDate",
  "wound.facility.placeOfService",
  "wound.facility.medicarePartBAuthorized",
  "wound.facility.hospicePatientInHospice",
  "wound.facility.hospiceFamilyConsent",
  "wound.facility.hospiceClinicallyNecessary",
  "wound.facility.medicarePartAStay",
  "wound.facility.postOpGlobalPeriod",
  "wound.facility.previousSurgeryCpt",
  "wound.facility.previousSurgeryDate",
  "wound.facility.medicareDaysInFacility",
];
