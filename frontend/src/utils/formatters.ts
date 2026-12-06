import moment from "moment-timezone";
import dataConstant from "../constants/dataConstants";
import dayjs from "dayjs";
import {
  ACUTE_WOUND_DAY_THRESHOLD,
  CONSERVATIVE_DAY_THRESHOLD,
  PLACE_OF_SERVICE_MAP,
} from "../constants/orderConstants";

export const formatPhoneNumber = (phone?: string) => {
  if (phone == "(___) ___-____") return "-";
  if (!phone) return "-";

  // Remove non-digits
  let digits = phone.replace(/\D/g, "");

  // If starts with 1 and has 11 digits, strip it for UI
  if (digits.length === 11 && digits.startsWith("1")) {
    digits = digits.substring(1);
  }

  // If not 10 digits, return raw value
  if (digits.length !== 10) return phone;

  // Format as (###) ###-####
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
};
export const dateFormatWithoutConversion = (date: string) => {
  if (!date) return "";

  return moment(date).format(dataConstant.dateFormat.dateFormatUSFormat);
};
export const dateFormat = (date: string) => {
  if (!date) return "";

  return moment
    .utc(date)
    .tz(dataConstant.dateFormat.centralAmericaTimeZone)
    .format(dataConstant.dateFormat.dateFormatUSFormat);
};

export const dateTimeFormat = (date: string) => {
  if (!date) return "";

  return `${moment
    .utc(date)
    .tz(dataConstant.dateFormat.centralAmericaTimeZone)
    .format(dataConstant.dateFormat.dateFormatWithTime)} CST`;
};

export const getWoundDuration = (dateString?: string) => {
  if (!dateString) return "-";

  const diagnosisDate = new Date(dateString);
  const today = new Date();

  const diffMs = today.getTime() - diagnosisDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return diffDays;
};

export const formatToDateOnly = (date?: string | Date | null) => {
  if (!date) return "";

  return moment(date).format(dataConstant.dateFormat.dateFormat);
};
export const displayValue = (value: any) => {
  if (value === null || value === undefined) return "-";
  if (typeof value === "string" && value.trim() === "") return "-";
  return value;
};

export const formatUSCurrency = (
  value: number | string | null,
  isCurrency: boolean = true
): string => {
  if (value === null || value === undefined || value === "")
    return isCurrency ? "$0.00" : "0";

  const num = Number(value);
  if (isNaN(num)) return isCurrency ? "$0.00" : "0";

  if (isCurrency) {
    return num.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } else {
    // Plain number with commas, keep decimals if present
    return num.toLocaleString("en-US", {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }
};

export const getTextColor = (
  value: string
):
  | "default"
  | "primary"
  | "secondary"
  | "error"
  | "info"
  | "success"
  | "warning" => {
  switch (value) {
    case "Pending":
      return "warning";
    case "Sent to mfg":
      return "info";
    case "Verified":
      return "success";
    case "Rejected":
      return "error";
    case "Submitted to mfg":
      return "info";
    case "Confirmed by mfg":
      return "success";

    default:
      return "default";
  }
};

export const findWoundTextById = (
  list: any[] | undefined,
  id: string | number | undefined,
  key: string,
  fallback = "-"
) => {
  if (!list || !id) return fallback;
  return list.find((item) => item.id === Number(id))?.[key] || fallback;
};

export const getErrorMessage = (error: any): string => {
  const backendErrors = error?.response?.data?.errors ?? error?.data?.errors;

  if (backendErrors && typeof backendErrors === "object") {
    // Pick first validation error only (recommended UX)
    const firstKey = Object.keys(backendErrors)[0];
    return backendErrors[firstKey]?.[0] ?? "Validation error occurred";
  }

  return error?.message || "Something went wrong while submitting order";
};

export const getNameInitials = (
  firstName?: string,
  lastName?: string
): string => {
  const first = (firstName ?? "").trim().slice(0, 2).toUpperCase();
  const last = (lastName ?? "").trim().slice(0, 2).toUpperCase();

  return `${first}${last}`;
};

export const getDayDiff = (start?: string, end?: string): number | null => {
  if (!start || !end) return null;

  const startDate = dayjs(start);
  const endDate = dayjs(end);

  if (!startDate.isValid() || !endDate.isValid()) return null;

  return endDate.diff(startDate, "day");
};

export const isTrue = (value: unknown): boolean => {
  return value === true || value === "true";
};

export const calculateTotalCoverage = (cart: any[] = []): number => {
  return cart.reduce((sum, item) => {
    const area = Number(item?.size?.area ?? 0);
    const qty = Number(item?.quantity ?? 0);
    return sum + area * qty;
  }, 0);
};

export const formatMessage = (
  template: string,
  values: Record<string, string | number>
): string =>
  Object.keys(values).reduce(
    (msg, key) => msg.replace(`{${key}}`, String(values[key])),
    template
  );

export const getCurrentDateTimeInCST = (): string => {
  return moment()
    .tz(dataConstant.dateFormat.centralAmericaTimeZone)
    .format(dataConstant.dateFormat.dateFormatUSFormat);
};

export const capitalizeFirst = (str: string) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

//  Place of service warning show mapping
export const getPlaceOfService = (placeOfService?: string | number) => {
  if (!placeOfService) return undefined;

  return (
    PLACE_OF_SERVICE_MAP[
      String(placeOfService) as keyof typeof PLACE_OF_SERVICE_MAP
    ] ??
    Object.values(PLACE_OF_SERVICE_MAP).find(
      (item) => item.value === String(placeOfService)
    )
  );
};
// Conservative Date diff check for warning show
export const getConservativeDaysInfo = (
  startDate?: string,
  endDate?: string
) => {
  const conservativeTotalDays = getDayDiff(startDate, endDate);

  return {
    conservativeTotalDays,
    isBelowThreshold:
      conservativeTotalDays !== null &&
      conservativeTotalDays < CONSERVATIVE_DAY_THRESHOLD,
  };
};

export const getWoundDurationInfo = (dateOfDiagnosis?: string) => {
  const duration = getWoundDuration(dateOfDiagnosis);

  return {
    duration,
    isAcuteWound:
      typeof duration === "number" && duration < ACUTE_WOUND_DAY_THRESHOLD,
  };
};

export const getTotalArea = (cart?: any[]) =>
  cart?.reduce(
    (sum, p) => sum + Number(p?.size?.area ?? 0) * Number(p?.quantity ?? 0),
    0
  ) ?? 0;

export const checkMueLimitExceeded = (cart?: any[]) => {
  const totalArea = getTotalArea(cart);
  const mueLimit = cart?.[0]?.mueLimit;

  return {
    totalArea,
    checkMueLimit: typeof mueLimit === "number" && totalArea >= mueLimit,
  };
};

export const isPatientFilled = (patientData: any): boolean => {
  if (!patientData) return false;

  const flattenValues = (obj: any): any[] =>
    Object.values(obj).flatMap((v) =>
      v && typeof v === "object" ? flattenValues(v) : v
    );

  return flattenValues(patientData).some(
    (val) => val !== "" && val !== null && val !== undefined
  );
};