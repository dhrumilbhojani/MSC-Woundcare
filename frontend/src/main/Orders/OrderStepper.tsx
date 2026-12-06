import { Box, Step, StepLabel, Stepper } from "@mui/material";

interface Props {
  steps: string[];
  activeStep: number;
}

const OrderStepper = ({ steps, activeStep }: Props) => {
  return (
    <Box sx={{ width: 250, p: 3 }}>
      <Stepper orientation="vertical" activeStep={activeStep}>
        {steps.map((label, index) => (
          <Step key={label}>
            <StepLabel
              sx={{
                "& .MuiStepLabel-label": {
                  color: activeStep === index ? "primary.main" : "text.secondary",
                  fontWeight: activeStep === index ? 600 : 400,
                },
              }}
            >
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
};

export default OrderStepper;
