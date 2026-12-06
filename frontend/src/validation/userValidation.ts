import { commonValidation } from "./commonValidation";

export const userValidation = {
  firstName: {
    required: "First name is required",
    pattern: {
      value: /^[A-Za-z\s\-']+$/,
      message:
        "First name must only contain letters, spaces, hyphens, or apostrophes",
    },
    maxLength: {
      value: 50,
      message: "First name cannot exceed 50 characters",
    },
  },
  lastName: {
    required: "Last name is required",
    pattern: {
      value: /^[A-Za-z\s\-']+$/,
      message:
        "Last name must only contain letters, spaces, hyphens, or apostrophes",
    },
    maxLength: {
      value: 50,
      message: "Last name cannot exceed 50 characters",
    },
  },
  email: commonValidation.email,
  phone: commonValidation.phone,
  role: {
    required: "Role is required",
  },
  organizationName: {
    required: "Organization name is required",
  },
  facilityName: {
    required: "Facility is required",
    maxLength: {
      value: 100,
      message: "Facility name cannot exceed 100 characters",
    },
    message: "Select at least one facility",
  },
  physicianNpi: {
    required: "Physician NPI is required",
    pattern: {
      value: /^\d{10}$/,
      message: "NPI number must be exactly 10 digits and contain digits only",
    },
  },
  title: {
    required: "Title is required",
    pattern: {
      value: /^[A-Za-z\s\-\.]+$/,
      message: "Title must only contain letters, spaces, hyphens, or periods",
    },
    maxLength: {
      value: 50,
      message: "Title cannot exceed 50 characters",
    },
  },
  address: {
    required: "Address is required",
    pattern: {
      value: /^[A-Za-z0-9\s,.\-\/]+$/,
      message:
        "Address can include letters, numbers, spaces, commas, periods, hyphens, or slashes",
    },
    maxLength: {
      value: 200,
      message: "Address cannot exceed 200 characters",
    },
  },
  physicianPTAN: {
    required: "Physician PTAN is required",
    maxLength: {
      value: 12,
      message: "Physician PTAN cannot exceed 12 characters",
    },
    minLength: {
      value: 2,
      message: "Physician PTAN must be at least 2 characters",
    },
    pattern: {
      value: /^[A-Za-z0-9]{2,12}$/,
      message: "Physician PTAN must be alphanumeric only (A–Z, 0–9)",
    },
  },
};
