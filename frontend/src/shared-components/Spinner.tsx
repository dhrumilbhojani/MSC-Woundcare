import React, { useEffect, useState } from "react";
import { Box, Backdrop, CircularProgress, Typography } from "@mui/material";
import { usePromiseTracker } from "react-promise-tracker";

interface SpinnerProps {
  /** Optional custom message shown below spinner */
  message?: string;
  /** Optional background color (default: semi-transparent white) */
  backdropColor?: string;
  /** Optional z-index for overlay (default: 9999) */
  zIndex?: number;
  /** Optional spinner color (default: 'primary') */
  color?:
    | "primary"
    | "secondary"
    | "inherit"
    | "success"
    | "error"
    | "info"
    | "warning";
  /** Delay (ms) before hiding spinner to prevent flicker (default: 100) */
  hideDelay?: number;
}

const Spinner: React.FC<SpinnerProps> = ({
  message,
  backdropColor = "rgba(255, 255, 255, 0.6)",
  zIndex = 9999,
  color = "primary",
  hideDelay = 100,
}) => {
  const { promiseInProgress } = usePromiseTracker()
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    if (promiseInProgress) {
      setShowSpinner(true);
    } else {
      timeout = setTimeout(() => setShowSpinner(false), hideDelay);
    }

    return () => clearTimeout(timeout);
  }, [promiseInProgress, hideDelay]);

  if (!showSpinner) return null;

  return (
    <Backdrop open sx={{ zIndex, backgroundColor: backdropColor }}>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
      >
        <CircularProgress color={color} />
        {message && (
          <Typography mt={2} color="text.secondary" variant="body2">
            {message}
          </Typography>
        )}
      </Box>
    </Backdrop>
  );
};

export default Spinner;
