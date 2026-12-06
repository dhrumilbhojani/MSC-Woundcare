import { Box, Button, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const PageNotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        position: "fixed",   
        inset: 0,           
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        px: 2,
      }}
    >
      <Stack spacing={2.5} maxWidth={420}>
        <Typography
          variant="h1"
          fontWeight={700}
          color="primary"
          sx={{ lineHeight: 1 }}
        >
          404
        </Typography>

        <Typography variant="h5" fontWeight={600}>
          Page Not Found
        </Typography>

        <Typography color="text.secondary">
          The page you're looking for doesn’t exist or may have been moved.
        </Typography>

        <Button
          variant="contained"
          size="large"
          sx={{
            textTransform: "none",
            borderRadius: 2,
            alignSelf: "center",
            px: 4,
          }}
          onClick={() => navigate("/")}
        >
          Go Back to Home
        </Button>
      </Stack>
    </Box>
  );
};

export default PageNotFound;
