import { FormLabel } from "@mui/material";

export const orderClinicalValidation = {
  type: {
    label: "Wound Type",
    placeholder: "Please select wound type",
    required: "Wound type is required",
  },
  bodyRegion: {
    label: "Body Region",
    placeholder: "Please select body region",
    required: "Body region is required",
  },
  regionGroup: {
    label: "Region Group",
    placeholder: "Region group",
  },
  laterality: {
    label: "Laterality",
    placeholder: "Please select laterality",
    required: "Laterality is required",
  },
  stage: {
    label: "Stage/Severity",
    placeholder: "Please select stage/severity",
    required: "Stage/Severity is required",
  },
  encounterType: {
    label: "Encounter Type",
    placeholder: "Please select encounter type",
    required: "Encounter type is required",
  },
  cptValidation: {
    message : "Please select at least one CPT code"
  },
  cptAdditional: {
    label: "Additional CPT Codes",
    placeholder: "Enter additional CPT codes",
    rules: {
      maxLength: {
        value: 250,
        message: "CPT code field cannot exceed 250 characters",
      },
      pattern: {
        value: /^((\d{5}|\d{4}[FT]|U\d{4}))(,\s*(\d{5}|\d{4}[FT]|U\d{4}))*$/,
        message:
          "CPT codes must contain only five digits and be separated by commas",
      },
    },
  },
  icd10Primary: {
    label: "ICD-10 Code (Primary)",
    placeholder: "Please select primary ICD-10 code",
    required: "Primary ICD-10 code is required",
  },
  icd10Secondary: {
    label: "ICD-10 Code (Secondary)",
    placeholder: "Please select secondary ICD-10 codes",
    required: "Secondary ICD-10 code is required",
  },
  dateOfDiagnosis: {
    label: "Date of Diagnosis",
    placeholder: "Please select date of diagnosis",
    required: "Date of diagnosis is required",
    futureDate: "Date of diagnosis date cannot be in the future",
  },
  startDateConservative: {
    label: "Start Date of Conservative Care",
    placeholder: "Please select start date",
    required: "Start date of conservative care is required",
  },
  endDateConservative: {
    label: "End Date of Conservative Care",
    placeholder: "Please select end date",
    required: "End date of conservative care is required",
  },
  firstApplicationDate: {
    label: "First Application Date",
    placeholder: "Please select first application date",
    required: "First application date is required",
    futureDate: "First application date cannot be in the future",
  },
  applicationNumber: {
    label: "Current Application Number",
    placeholder: "Please enter current application number",
    required: "Current application number is required",
    pattern: "Only numeric values are allowed",
    helperText:
      "Number of prior applications plus this order's application cannot exceed 8 over a 12 week period.",
  },
  confirmConservativeTherapy: {
    label:
      "I confirm that Off-loading / Pressure Redistribution, Edema / Circulation Management, Infection Control, Nutritional Optimization, Moisture Balance, and Blood Glucose / Comorbidity Control conservative therapies have been completed.",
    required: "You must confirm that conservative therapy has been completed.",
  },
  confirmNpwtTherapy: {
    label:
      "NPWT (Negative Pressure Wound Therapy) conservative therapy has been completed.",
  },
  confirmAdjunctiveTherapy: {
    label:
      "Adjunctive Therapies (e.g., Ultrasound, Hyperbaric Oxygen Therapy, Electrical Stimulation, or other modalities) have been completed.",
  },
  placeOfService: {
    label: "Place of Service",
  },
  hospiceFamilyConsent: {
    label: "Family Consent Obtained",
    required: "Family consent is required",
  },
  hospiceClinicallyNecessary: {
    label: "Clinically Necessary per Hospice Guidelines",
    required: "Clinically necessary per hospice guidelines is required",
  },
  previousSurgeryCpt: {
    label: "Previous Surgery CPT",
    placeholder: "5-digit CPT code",
    pattern: "Enter a valid 5-digit CPT code",
  },
  previousSurgeryDate: {
    label : "Surgery Date",
    futureDate: "Surgery date cannot be in the future",
  }, 
  woundDuration: {
    label: "Wound Duration",
  },
  medicarePartBAuthorized: {
    label : "Confirmed patient is under part B benefits (If patient is under part A graft will not be paid as out patient services)"
  },
  medicareDaysInFacility: {
    label: "Days in Facility"
  },
  postOpGlobalPeriod: {
    label: "Patient under Post-Op Global Period"
  }
};
