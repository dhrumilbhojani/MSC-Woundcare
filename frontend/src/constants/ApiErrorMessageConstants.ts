export const API_STATUS_CODE = {
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const COMMON_API_ERROR_MESSAGES: Record<number, string> = {
  [API_STATUS_CODE.BAD_REQUEST]: "Invalid request. Data not found.",
  [API_STATUS_CODE.INTERNAL_SERVER_ERROR]:
    "Server error. Please try again later.",
};

export const ORDER_ERROR_MESSAGES: Record<number, string> = {
  [API_STATUS_CODE.NOT_FOUND]: "Order not found",
};

export const USER_ERROR_MESSAGES: Record<number, string> = {
  [API_STATUS_CODE.BAD_REQUEST]: "Invalid request. User data not found.",
};
export const DEFAULT_API_ERROR_MESSAGE =
  "Something went wrong. Please try again.";
