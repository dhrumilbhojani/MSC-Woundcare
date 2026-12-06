import dayjs from "dayjs";

// ---------------- Order Plan Type ---------------------
export const ORDER_PLAN_TYPE_OPTIONS = [
  { value: "", label: "Please select plan type" },
  { value: "ffs", label: "FFS (Fee for Service)" },
  { value: "hmo", label: "HMO" },
  { value: "ppo", label: "PPO" },
  { value: "pos", label: "POS" },
  { value: "epo", label: "EPO" },
  { value: "medicare_advantage", label: "Medicare Advantage" },
  { value: "other", label: "Other" },
];

export const ORDER_PHYSICIAN_STATUS_OPTION = [
  { value: "", label: "Please select physician status" },
  { value: "in_network", label: "In-Network" },
  { value: "out_of_network", label: "Out-of-Network" },
  { value: "not_sure", label: "Not Sure" },
];

export const ORDER_IVR_STATUS_OPTION = [
  { value: "", label: "Please select IVR status" },
  { label: "N/A", value: "N/A" },
  { label: "Pending", value: "Pending" },
  { label: "Sent to mfg", value: "Sent to mfg" },
  { label: "Verified", value: "Verified" },
  { label: "Rejected", value: "Rejected" },
];
export const ORDER_STATUS_OPTION = [
  { value: "", label: "Please select order status" },
  { label: "Pending", value: "Pending" },
  { label: "Submitted to mfg", value: "Submitted to mfg" },
  { label: "Confirmed by mfg", value: "Confirmed by mfg" },
];

export const POS_RULES = {
  "31": {
    showMedicareB: true, // Skilled Nursing Facility
    showHospice: false,
    showHospiceFields: false,
  },
  "34": {
    showMedicareB: false,
    showHospice: true,
    showHospiceFields: true,
  },
  default: {
    showMedicareB: false,
    showHospice: false,
    showHospiceFields: false,
  },
};

export const ORDER_PLACE_OF_SERVICE = [
  { value: "", label: "Please select place of service" },
  { value: "11", label: "11 - Office" },
  { value: "12", label: "12 - Home" },
  { value: "22", label: "22 - Hospital Outpatient" },
  { value: "31", label: "31 - Skilled Nursing Facility (SNF)" },
  { value: "32", label: "32 - Nursing Facility" },
  { value: "34", label: "34 - Hospice" },
];

export const GENDER_OPTIONS = [
  { value: "", label: "Please select gender" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
  { label: "Prefer not to say", value: "unknown" },
];
export const ORDER_SHIPPING_OPTIONS = [
  { value: "", label: "Please select shipping speed" },
  {
    value: "1st_am",
    label: "1st AM (before 9AM) - Next business day",
    alertMessage:
      "A person is required at the facility starting at 7:00 AM CST to receive deliveries before 9:00 AM CST.",
  },
  {
    value: "early_next_day",
    label: "Early Next Day (9AM-12PM)",
    alertMessage:
      "If order is placed after 2 PM CST and service date is next day then please contact support.",
  },
  {
    value: "standard_next_day",
    label: "Standard Next Day",
    alertMessage:
      "If order is placed after 2 PM CST and service date is next day then please contact support.",
  },
  {
    value: "standard_2_day",
    label: "Standard 2 Day",
  },
  {
    value: "choose_delivery_date",
    label: "Choose Delivery Date",
    showDatePicker: true,
  },
];

export const ORDER_WOUND_TYPE_CONDITIONAL_FIELDS = [
  {
    value: "Diabetic Lower-Extremity Ulcer (DLU)",
    label: "Diabetes Type",
    name: "diabetesType",
  },
  {
    value: "Venous Leg Ulcer (VLU)",
    label: "Venous Insufficiency",
    name: "venous",
  },
  {
    value: "Surgical Wound",
    label: "Complication Type",
    name: "complicationType",
  },
  {
    value: "Traumatic Wound",
    label: "Mechanism",
    name: "mechanism",
  },
];

export type CptKey =
  | "cpt_1"
  | "cpt_2"
  | "cpt_3"
  | "cpt_4"
  | "cpt_5"
  | "cpt_6"
  | "cpt_7"
  | "cpt_8";

export const APPLICATION_CPT_CODES: { key: CptKey; code: string }[] = [
  { key: "cpt_1", code: "15271" },
  { key: "cpt_2", code: "15272" },
  { key: "cpt_3", code: "15273" },
  { key: "cpt_4", code: "15274" },
  { key: "cpt_5", code: "15275" },
  { key: "cpt_6", code: "15276" },
  { key: "cpt_7", code: "15277" },
  { key: "cpt_8", code: "15278" },
];

// Business-day calculation (skip weekends)
export const addBusinessDays = (days: number) => {
  let date = dayjs();
  let added = 0;

  while (added < days) {
    date = date.add(1, "day");
    const weekday = date.day(); // 0 = Sun, 6 = Sat
    if (weekday !== 0 && weekday !== 6) added++;
  }

  return date.startOf("day");
};

const normalizeArea = (value: number | string): number => {
  if (typeof value === "number") return value;

  if (typeof value === "string") {
    const cleaned = value.replace(/,/g, "");
    const parsed = Number(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  return 0;
};
export const getSuggestedCPT = (
  area: number | string,
  regionGroup: "Trunk/Arms/Legs" | "Face/Scalp/Neck/Hands/Feet",
  code: string
): boolean => {
  const normalizedArea = normalizeArea(area);
  if (!normalizedArea || normalizedArea <= 0 || !regionGroup) return false;

  const isTrunk = regionGroup === "Trunk/Arms/Legs";

  if (isTrunk) {
    if (normalizedArea <= 25) return code === "15271";
    if (normalizedArea <= 100) return code === "15272";
    if (normalizedArea > 100) return code === "15273" || code === "15274";
  } else {
    if (normalizedArea <= 25) return code === "15275";
    if (normalizedArea <= 100) return code === "15276";
    if (normalizedArea > 100) return code === "15277" || code === "15278";
  }

  return false;
};

export const CONDITIONAL_WOUND_FIELDS = [
  "mechanism",
  "complicationType",
  "venous",
  "diabetesType",
  "stage",
  "icd10Primary",
  "icd10Secondary",
];

type PlaceOfServiceConfig = {
  title: string;
  value: string;
  message: string;
};

export const PLACE_OF_SERVICE_MAP: Record<string, PlaceOfServiceConfig> = {
  SNF: {
    value: "31",
    title: "SNF",
    message: "Place of service is SNF. Please review before proceeding.",
  },
  Hospice: {
    value: "34",
    title: "Hospice",
    message: "Place of service is Hospice. Please review before proceeding.",
  },
};

export const IVR_NURSING_HOME_DEFAULT_VALUES = "31";

export const RE_ORDER = "RE-ORDER";
export const ORDER_MESSAGES = {
  CREATE_ORDER_SUBTITLE:
    "Complete your wound care order in {steps} simple steps",
  woundDuration:
    "Wound duration is less than 28 days. Conservation period applies.",
  conservativeCare: "Conservative Care is less than the required 30 days",
  productMUILimit:
    " Total coverage is equal to or exceed the product’s MUE limit. Please review.",
  chooseDeliveryDate: "Choose Delivery Date",
};

export const ACUTE_WOUND_DAY_THRESHOLD = 28;
export const CONSERVATIVE_DAY_THRESHOLD = 30;
export const MAX_APPLICATION_LIMIT = 10;
export const TRACKING_RULES = {
  UPS: {
    carrier: "UPS",
    prefix: "1Z",
    url: (tracking: string) => `https://www.ups.com/track?tracknum=${tracking}`,
  },

  FEDEX: {
    carrier: "FedEx",
    minLength: 12,
    maxLength: 14,
    url: (tracking: string) =>
      `https://www.fedex.com/fedextrack/?trknbr=${tracking}`,
  },

  USPS: {
    carrier: "USPS",
    minLength: 20,
    maxLength: 22,
    url: (tracking: string) =>
      `https://tools.usps.com/go/TrackConfirmAction?tLabels=${tracking}`,
  },

  DHL: {
    carrier: "DHL",
    length: 10,
    url: (tracking: string) =>
      `https://www.dhl.com/en/express/tracking.html?AWB=${tracking}`,
  },

  FALLBACK: {
    carrier: "Unknown",
    url: (tracking: string) => `https://parcelsapp.com/en/tracking/${tracking}`,
  },
};
export const ORDER_FORM_MESSAGES = {
  CONFIRM_SUBMISSION: {
    TITLE: "Confirm Order Submission",
    DESCRIPTION: {
      LINE_1:
        "Please verify that all order details are correct and that patient consent has been obtained.",
      LINE_2:
        "Once submitted, this order will proceed for validation and fulfillment.",
    },
  },

  CONFIRM_ORDER_FORM_SUBMISSION: {
    TITLE: "Confirm Order Form Submission",
    DESCRIPTION: {
      LINE_1:
        "Please verify that all order details are correct and that patient consent has been obtained.",
      LINE_2:
        "Once submitted, this order will proceed for validation and fulfillment.",
    },
  },
};
