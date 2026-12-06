export const patientInsuranceValidation = {
  provider: {
    label: "Provider",
    placeholder: "Please select provider",
    required: "Provider is required",
  },
  facility: {
    label: "Facility",
    placeholder: "Please select facility",
    required: "Facility is required",
  },
  firstName: {
    label: "First Name",
    placeholder: "Enter first name",
    rules: {
      required: "First name is required",
      minLength: {
        value: 2,
        message: "First name must be at least 2 characters",
      },
      maxLength: {
        value: 50,
        message: "First name cannot exceed 50 characters",
      },
      pattern: {
        value: /^[\p{L}][\p{L} .'\-]*$/u,
        message: "Invalid characters in name",
      },
    },
  },
  lastName: {
    label: "Last Name",
    placeholder: "Enter last name",
    rules: {
      required: "Last name is required",
      minLength: {
        value: 2,
        message: "Last name must be at least 2 characters",
      },
      maxLength: {
        value: 50,
        message: "Last name cannot exceed 50 characters",
      },
      pattern: {
        value: /^[\p{L}][\p{L} .'\-]*$/u,
        message: "Invalid characters in name",
      },
    },
  },
  dob: {
    label: "Date of Birth",
    required: "Date of birth is required",
    futureDate: "Date of birth cannot be in the future",
  },
  gender: {
    label: "Gender",
    required: "Gender is required",
  },
  address: {
    label: "Address",
    placeholder: "Enter patient address",
    rules: {
      required: "Address is required",
      maxLength: {
        value: 200,
        message: "Address cannot exceed 200 characters",
      },
    },
  },
  email: {
    label: "Email (Optional)",
    placeholder: "Enter email",
    rules: {
      //  minLength: {
      //       value: 5,
      //       message: "Email must be at least 5 characters long",
      //     },
      maxLength: {
        value: 100,
        message: "Email cannot exceed 100 characters",
      },
      pattern: {
        value:
          /^(?!.*\.\.)([A-Za-z0-9._%+-])+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/i,
        message: "Please enter a valid email address",
      },
    },
  },
  expectedServiceDate: {
    label: "Expected Service Date",
    required: "Expected service date is required",
    minDate: "Expected service date cannot be in the past",
  },
  shippingSpeed: {
    label: "Shipping Speed",
    required: "Shipping speed is required",
  },
  deliveryDate: {
    label: "Delivery Date",
    required: "Delivery date is required",
    minDate: "Delivery date cannot be in the past",
  },
  primaryInsurance: {
    label: "Insurance Name",
    required: "Insurance name is required",
    placeholder: "Please select insurance name",
  },
  primarySubscriberName: {
    label: "Subscriber Name",
    placeholder: "Enter subscriber name",
    rules: {
      required: "Subscriber name is required",
      maxLength: {
        value: 50,
        message: "Subscriber name cannot exceed 50 characters",
      },
    },
  },
  primaryRelationshipToPatient: {
    label: "Relationship to Patient",
    placeholder: "Spouse, Parent, etc.",
    rules: {
      required: "Relationship to patient is required",
      maxLength: {
        value: 50, // set your desired maximum length
        message: "Relationship cannot exceed 50 characters",
      },
      minLength: {
        value: 2, // optional, enforce minimum length
        message: "Relationship must be at least 2 characters",
      },
      pattern: {
        value: /^[a-zA-Z\s]+$/, // optional: letters and spaces only
        message: "Relationship can only contain letters and spaces",
      },
    },
  },
  planType: {
    label: "Plan Type",
    required: "Plan type is required",
  },
  physicianStatus: {
    label: "Physician Status With Primary",
    required: "Physician status with primary is required",
  },

  secondaryPhysicianStatus: {
    label: "Physician Status With Secondary",
    required: "Physician status with secondary is required",
  },
  secondarySubscriberName: {
    label: "Subscriber Name",
    required: "Subscriber name is required",
    placeholder: "Enter subscriber name",
    rules: {
      required: "Subscriber name is required",
      maxLength: {
        value: 50, // set your desired maximum length
        message: "Subscriber name cannot exceed 50 characters",
      },
    },
  },
  secondaryRelationshipToPatient: {
    label: "Relationship to Patient",
    placeholder: "Spouse, Parent, etc.",
    rules: {
      required: "Relationship to patient is required",
      maxLength: {
        value: 50, // set your desired maximum length
        message: "Relationship cannot exceed 50 characters",
      },
      minLength: {
        value: 2, // optional, enforce minimum length
        message: "Relationship must be at least 2 characters",
      },
      pattern: {
        value: /^[a-zA-Z\s]+$/, // optional: letters and spaces only
        message: "Relationship can only contain letters and spaces",
      },
    },
  },
  secondaryInsurance: {
    label: "Insurance Name",
    required: "Insurance name is required",
    placeholder: "Please select insurance name",
  },
  secondaryMemberId: {
    label: "Member ID",
    placeholder: "Enter member id (123456789A)",
    rules: {
      required: "Member id is required",
      maxLength: {
        value: 50,
        message: "Member id cannot exceed 50 characters",
      },
      pattern: {
        value: /^[A-Za-z0-9\-\/]+$/,
        message:
          "Member ID can include letters, numbers, and symbols ( - / ) only",
      },
    },
  },
  primaryMemberId: {
    label: "Member ID",
    placeholder: "Enter member id (123456789A)",
    rules: {
      required: "Member id is required",
      maxLength: {
        value: 50,
        message: "Member id cannot exceed 50 characters",
      },
      pattern: {
        value: /^[A-Za-z0-9\-\/]+$/,
        message:
          "Member ID can include letters, numbers, and symbols ( - / ) only",
      },
    },
  },
  secondaryPlanType: {
    label: "Plan Type",
    required: "Plan type is required",
  },
};
