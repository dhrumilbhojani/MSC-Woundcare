import { COMMON_API_ERROR_MESSAGES, DEFAULT_API_ERROR_MESSAGE } from "../constants/ApiErrorMessageConstants";


export const resolveApiErrorMessage = (
  status?: number,
  moduleMessages?: Record<number, string>
): string => {
  if (!status) return DEFAULT_API_ERROR_MESSAGE;

  return (
    moduleMessages?.[status] ||
    COMMON_API_ERROR_MESSAGES[status] ||
    DEFAULT_API_ERROR_MESSAGE
  );
};

export const handleApiError = ({
  error,
  moduleMessages,
  navigate,
  redirectTo,
  showSnackbar,
}: {
  error: any;
  moduleMessages?: Record<number, string>;
  navigate: Function;
  redirectTo: string;
  showSnackbar: (msg: string, type: "error") => void;
}) => {
  const status = error?.response?.status ?? error?.status;
  const message = resolveApiErrorMessage(status, moduleMessages);

  showSnackbar(message, "error");

  navigate(redirectTo, {
    state: {
      error: message,
      status,
    },
  });
};
