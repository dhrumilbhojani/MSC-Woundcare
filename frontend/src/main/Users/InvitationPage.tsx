import { useEffect, useState } from "react";
import { trackPromise } from "react-promise-tracker";
import { useSearchParams } from "react-router-dom";
import dataConstant from "../../constants/dataConstants";
import useSnackState from "../../shared-components/snackbar/SnackState";
import { acceptInvitation } from "../../api/userService";
import { Button } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import invitationMessages from "../../constants/messageConstants";

export default function InvitationPage() {
  const [searchParams] = useSearchParams();
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);

  useEffect(() => {
    const inviteId = searchParams.get("guid");

    if (inviteId) {
      handleAcceptInvitation(inviteId);
    } else {
      setMessage(invitationMessages.INVALID_LINK);
    }
  }, []);

  const handleAcceptInvitation = async (inviteId: string) => {
    trackPromise(
      (async () => {
        try {
          const res = await acceptInvitation(inviteId);

          if (res?.data?.status === dataConstant.APIStatus.Success) {
            setIsSuccess(true);
            if (res.data?.data?.changePasswordFlow === true) {
              setMessage(invitationMessages.SUCCESS_FIRST_TIME);
            } else {
              setMessage(invitationMessages.SUCCESS_ALREADY);
            }
          } else {
            setIsSuccess(false);
            setMessage(invitationMessages.ERROR_GENERIC);
          }
        } catch (err: any) {
          setLoading(false);
          setIsSuccess(false);
          const msg =
            err?.response?.data?.message || invitationMessages.ERROR_GENERIC;
          setMessage(msg);
          showSnackbar(msg, "error");
        } finally {
          setLoading(false);
        }
      })()
    );
  };

  const handleLogin = () => {
    window.location.assign("/orders");
  };

  return loading ? (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #eef2ff, #f8fafc, #e0e7ff)",
        fontSize: "20px",
        fontWeight: 500,
        color: "#333",
      }}
    >
      Processing invitation...
    </div>
  ) : (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #eef2ff, #f8fafc, #e0e7ff)",
        padding: 20,
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "40px 45px",
          borderRadius: "18px",
          width: "430px",
          textAlign: "center",
          boxShadow: "0 10px 28px rgba(0,0,0,0.12)",
        }}
      >
        {/* ICON */}
        {isSuccess === true && (
          <CheckCircleIcon
            style={{ fontSize: 70, color: "#28a745", marginBottom: 10 }}
          />
        )}

        {isSuccess === false && (
          <ErrorIcon
            style={{ fontSize: 70, color: "#d9534f", marginBottom: 10 }}
          />
        )}

        {/* MESSAGE */}
        <h2
          style={{
            fontSize: "22px",
            marginBottom: "22px",
            fontWeight: 600,
            color: "#333",
            lineHeight: 1.4,
          }}
        >
          {message}
        </h2>

        {/* LOGIN BUTTON */}
        <Button
          variant="contained"
          color="primary"
          size="large"
          fullWidth
          onClick={handleLogin}
          style={{
            padding: "10px 0",
            borderRadius: "10px",
            fontSize: "16px",
            fontWeight: 500,
          }}
        >
          Click Here To Login
        </Button>
      </div>
    </div>
  );
}
