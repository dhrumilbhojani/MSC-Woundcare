import { useState } from "react";

interface SnackStateType {
    openSnack: boolean;
    message: string;
    severity: string;
}

type SeverityType = "success" | "error" | "warning" | "info" | "";

export default function useSnackState(): [
    SnackStateType,
    (event?: React.SyntheticEvent | Event, reason?: string) => void,
    (message: string, severity?: SeverityType) => void
] {
    const [snack, setSnack] = useState<SnackStateType>({
        openSnack: false,
        message: "",
        severity: "",
    });

    const closeSnack = (event?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === "clickaway") {
            return;
        }
        setSnack((prevState) => ({ ...prevState, openSnack: false }));
    };

    const showSnackbar = (message: string, severity: SeverityType = "") => {
        setSnack({ openSnack: true, message, severity });
    };

    return [snack, closeSnack, showSnackbar];
}