import React from "react";
import MuiAlert, { type AlertColor, type AlertProps } from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";

interface SnackObject {
    openSnack: boolean;
    message: string;
    severity: AlertColor; // "success" | "info" | "warning" | "error"
}

interface CommonSnackBarProps {
    snackObj: SnackObject;
    closeSnack: (event?: React.SyntheticEvent | Event, reason?: string) => void;
    buttonProp?: React.ReactNode;
    duration?: number;
}

// Forward ref version of MUI Alert
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
    props,
    ref
) {
    return <MuiAlert elevation={6} variant="filled" ref={ref} {...props} />;
});

const CommonSnackBar: React.FC<CommonSnackBarProps> = ({
    snackObj,
    closeSnack,
    buttonProp,
    duration,
}) => {
    const { openSnack, message, severity } = snackObj;

    return (
        <Snackbar
            open={openSnack}
            autoHideDuration={duration || 2000}
            onClose={closeSnack}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
            <Alert onClose={closeSnack} severity={severity}>
                <div>
                    {message}
                    {buttonProp}
                </div>
            </Alert>
        </Snackbar>
    );
};

export default CommonSnackBar;