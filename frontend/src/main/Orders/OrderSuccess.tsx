import { Box, Typography, Button } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { IconCheck } from "@tabler/icons-react";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId || "---"; //get dynamic order id

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
    @keyframes fall-spin {
      0% {
        transform: translateY(-100vh) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(720deg);
        opacity: 0;
      }
    }
      /* Initially disable delay */
      .falling-box {
        --delay: 0s;
      }
  `;
    document.head.appendChild(style);

    // After a short delay, update all elements' CSS var (no re-render)
    const timeout = setTimeout(() => {
      document.querySelectorAll(".falling-box").forEach((el) => {
        el.style.setProperty("--delay", `${Math.random() * 3}s`);
      });
    }, 1000); // 1 second after load

    return () => {
      clearTimeout(timeout);
      document.head.removeChild(style);
    };
  }, []);

  return (
    <Box
      className="cm-success-wrapper"
      sx={{
        flex: "1 1 0",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        textAlign: "center",
        overflow: "hidden",
        p: 2,
        gap: 1,
      }}
    >
      {/* Confetti Layer */}
      {[...Array(120)].map((_, i) => {
        const size = Math.random() * 6 + 6; // random size 6px - 12px

        return (
          <Box
            key={i}
            sx={{
              position: "absolute",
              width: `${size}px`,
              height: `${size * 1.5}px`,
              borderRadius: "2px",
              top: `${Math.random() * 100}vh`, // start anywhere vertically
              left: `${Math.random() * 100}vw`, // start anywhere horizontally
              backgroundColor:
                i % 3 === 0
                  ? "primary.main"
                  : i % 3 === 1
                  ? "warning.main"
                  : "secondary.main",
              opacity: 0.7,
              zIndex: -2,
              animation: "fall-spin linear infinite",
              animationDuration: `${Math.random() * 4 + 4}s`,
              // animationDelay: `${Math.random() * 3}s`,
              animationDelay: "var(--delay)",
            }}
          />
        );
      })}

      {/* Success Vector */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="250"
        height="240"
        viewBox="0 0 250 240"
        fill="none"
      >
        <path
          d="M240 120C240 186.274 186.274 240 120 240C53.7258 240 0 186.274 0 120C0 53.7258 53.7258 0 120 0C186.274 0 240 53.7258 240 120ZM2.39999 120C2.39999 184.949 55.0513 237.6 120 237.6C184.949 237.6 237.6 184.949 237.6 120C237.6 55.0513 184.949 2.39999 120 2.39999C55.0513 2.39999 2.39999 55.0513 2.39999 120Z"
          fill="var(--primary-lightest2)"
        />
        <path
          d="M120 200C164.183 200 200 164.183 200 120C200 75.8172 164.183 40 120 40C75.8172 40 40 75.8172 40 120C39.9999 164.183 75.8171 200 120 200Z"
          fill="var(--primary-lightest1)"
        />
        <path
          d="M100.827 153.656L94.2824 141.025C80.1023 113.515 47.4446 88.9292 36.0352 81.7738L46.812 65.6522C60.3157 74.1166 87.3014 95.0812 104.23 119.994C135.535 82.9082 179.777 44.7094 239.006 3.5L249.106 18.7708C185.842 62.7944 140.313 103.044 110.033 141.832L100.827 153.656Z"
          fill="var(--primary-main)"
        />
      </svg>
      {/* Success Vector */}

      <Typography variant="h4" color="secondary">
        New Order Form Successfully Submitted!
      </Typography>

      <Typography variant="body2" color="default">
        Order ID: <strong>{orderId}</strong>
      </Typography>

      <Button
        variant="contained"
        sx={{ textTransform: "none" }}
        onClick={() => navigate("/orders")}
      >
        Back to Orders
      </Button>
    </Box>
  );
};

export default OrderSuccess;
