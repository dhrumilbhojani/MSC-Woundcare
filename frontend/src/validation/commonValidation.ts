// Common reusable validation rules shared across modules

export const commonValidation = {
  name: {
    required: "Name is required",
    pattern: {
      value: /^[A-Za-z\s\-']+$/,
      message:
        "Name must only contain letters, spaces, hyphens, or apostrophes",
    },
    maxLength: {
      value: 50,
      message: "Name cannot exceed 50 characters",
    },
  },
  email: {
    required: "Email is required",
    pattern: {
      value: /^(?!.*\.\.)([A-Za-z0-9._%+-])+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/i,
      message: "Please enter a valid email address",
    },
    maxLength: {
      value: 100,
      message: "Email address cannot exceed 100 characters",
    },
  },
  phone: {
    required: "Phone is required",
    pattern: {
      value: /^\d{3}-\d{3}-\d{4}$/,
      message: "Enter a valid phone",
    },
  },
};

export const nameValidation = (label: string, maxLength: Number) => ({
  required: `${label} is required`,
  pattern: {
    value: /^[A-Za-z\s\-']+$/,
    message: `${label} must only contain letters, spaces, hyphens, or apostrophes`,
  },
  maxLength: {
    value: 50,
    message: `${label} cannot exceed 50 characters`,
  },
});
