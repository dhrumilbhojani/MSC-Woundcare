export const shippingDetailValidation = {
  shippingCarrier: {
    label: "Carrier",
    placeholder: "e.g., FedEx, UPS",
    rules: {
      maxLength: {
        value: 50,
        message: "Carrier cannot exceed 50 characters",
      },
    },
  },
  trackingNumber: {
    label: "Tracking #",
    placeholder: "Tracking number",
    rules: {
      maxLength: {
        value: 50,
        message: "Tracking number cannot exceed 50 characters",
      },
      pattern: {
        value: /^[A-Za-z0-9]+$/,
        message:
          "Tracking number must be alphanumeric and must not contain spaces or special characters.",
      },
    },
  },
  shippingSpeed: {
    label: "Shipping Speed",
  },
  shippingAddress: {
    label: "Shipping Address",
    placeholder: "Enter shipping address",
    rules: {
      maxLength: {
        value: 100,
        message: "Shipping address cannot exceed 100 characters",
      },
    },
  },
};
