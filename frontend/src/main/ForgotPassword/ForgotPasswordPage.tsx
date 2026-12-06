import {
  Box,
  TextField,
  Typography,
  Button,
  InputAdornment,
  Divider,
  Link,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { IconMail } from "@tabler/icons-react";

interface LoginForm {
  email: string;
  password: string;
}

const ForgotPasswordPage: React.FC = () => {

  // Setup React Hook Form
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginForm) => {
    console.log("Form Submitted:", data);
    alert(`Email: ${data.email}\nPassword: ${data.password}`);
  };

  return (
    <Box maxWidth="500px" width="100%" textAlign={{ xs: "center" }}>
      <img src="/msc-woundcare.png" alt="Logo" className="cm-logo" />

      <Typography variant="h1" color="primary" mt={5}>
        Forgot Password
      </Typography>

      <Divider
        sx={{
          maxWidth: 36,
          borderWidth: 2,
          borderRadius: 4,
          bgcolor: "primary.main",
          mt: 0.5,
          mb: 1,
          mx: { xs: "auto" },
        }}
      />

      <Typography variant="body1" color="default.light" mb={2} maxWidth="75%" mx="auto">
        Enter your registered email address, and we'll send you a link to reset your password
      </Typography>

      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        {/* Email Field */}
        <Controller
          name="email"
          control={control}
          rules={{
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email address",
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              label="Email Address"
              placeholder="Enter your email"
              variant="outlined"
              fullWidth
              margin="normal"
              error={!!errors.email}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconMail color="var(--primary-main)" strokeWidth={1} />
                    </InputAdornment>
                  ),
                },
                inputLabel: {
                  shrink: true
                }
              }}
            />
          )}
        />
        <Button
          type="submit"
          variant="contained"
          color="primary"
          fullWidth
          sx={{ mt: 2 }}
        >
          Submit
        </Button>
        <Box mt={1} textAlign={"center"}>
          <Link component={RouterLink} to="/login" underline="hover"
            color="primary">
            Back to Login
          </Link>
        </Box>
      </Box>
    </Box>
  );
};

export default ForgotPasswordPage;
