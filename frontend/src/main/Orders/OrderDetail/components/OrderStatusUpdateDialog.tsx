import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Typography,
  IconButton,
  Paper,
  Chip,
  Button,
  Checkbox,
  FormControlLabel,
  TextField,
  MenuItem,
  Grid,
} from "@mui/material";
import { IconX, IconArrowNarrowRight } from "@tabler/icons-react";
import { Controller } from "react-hook-form";
import { ORDER_SHIPPING_OPTIONS } from "../../../../constants/orderConstants";
import { getTextColor } from "../../../../utils/formatters";
import { shippingDetailValidation } from "../../../../validation/shippingDetailValidation";
import { useEffect } from "react";
import ControlledDatePicker from "../../../../shared-components/ControlledDatePicker";
import { patientInsuranceValidation } from "../../../../validation/patientInsuranceValidation";
import dayjs from "dayjs";

type Props = {
  open: boolean;
  onClose: () => void;
  entityTitle: string;
  referenceNumber: string | number;

  currentStatus: string;
  nextStatus: string;

  notifyLabel?: string;

  onUpdate: (data: any) => void;

  control: any;
  handleSubmit: any;
  reset?: (values?: any, options?: any) => void;
  type?: string;
};

export default function OrderStatusUpdateDialog({
  open,
  onClose,
  entityTitle,
  referenceNumber,
  currentStatus,
  nextStatus,
  notifyLabel = "Send notification",
  onUpdate,
  control,
  handleSubmit,
  reset,
  type,
}: Props) {
  const nextStatusColor = getTextColor(nextStatus || "Pending");
  const currentStatusColor = getTextColor(currentStatus || "Pending");

  useEffect(() => {
    if (open && reset) {
      reset((prev: any) => ({
        ...prev,
        notify: true,
        comment: "",
      }));
    }
  }, [open, reset]);

  const onSubmit = (formData: any) => {
    // cleanup + trim
    const cleaned = {
      comment: formData.comment?.trim() || "",
      notify: !!formData.notify,
      shippingCarrier: formData.shippingCarrier?.trim() || "",
      trackingNumber: formData.trackingNumber?.trim() || "",
      shippingSpeed: formData.shippingSpeed || "",
      deliveryDate: formData.deliveryDate || "",
      shippingAddress: formData.shippingAddress?.trim() || "",
    };

    onUpdate(cleaned);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      {/* HEADER */}
      <DialogTitle>
        <Stack direction={"column"}>
          <Stack>{entityTitle}</Stack>
          <Stack>
            <Typography
              variant="subtitle2"
              color="secondary.main"
              textAlign={"center"}
            >
              Ref #{referenceNumber} -{" "}
              {type === "orderForm" ? "Order Form" : "IVR Form"}
            </Typography>
          </Stack>
        </Stack>

        <IconButton onClick={onClose}>
          <IconX color="var(--primary-main)" size={24} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        <Stack gap={2}>
          {/* STATUS VISUAL */}
          <Paper
            sx={{
              bgcolor: "var(--primary-lightest2)",
              p: 1,
              borderRadius: 2,
              border: "1px solid var(--primary-lightest1)",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Typography variant="subtitle2">Status Change:</Typography>
            <Chip
              label={currentStatus}
              color={currentStatusColor}
              size="small"
              className="MuiChip-lightFilled"
            />

            <IconArrowNarrowRight stroke={1.5} size={32} />

            <Chip
              label={nextStatus}
              color={nextStatusColor}
              size="small"
              className="MuiChip-lightFilled"
            />
          </Paper>
          {/* NOTIFY CHECKBOX */}
          <Controller
            name="notify"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label={notifyLabel}
              />
            )}
          />

          {/* COMMENT FIELD */}
          <Controller
            name="comment"
            control={control}
            rules={{
              maxLength: {
                value: 200,
                message: "Max 200 characters allowed",
              },
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Comment (Optional)"
                fullWidth
                multiline
                rows={2}
                size="small"
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  `${field.value?.length || 0}/200 characters`
                }
                inputProps={{ maxLength: 200 }}
              />
            )}
          />

          {/* SHIPPING INFO SECTION */}
          {nextStatus === "Confirmed by mfg" && (
            <>
              <Typography variant="subtitle1" fontWeight={600}>
                Shipping Information (Optional)
              </Typography>

              <Grid container spacing={2}>
                {/* CARRIER */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="shippingCarrier"
                    control={control}
                    rules={shippingDetailValidation.shippingCarrier.rules}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        label={shippingDetailValidation.shippingCarrier.label}
                        placeholder={
                          shippingDetailValidation.shippingCarrier.placeholder
                        }
                        fullWidth
                        size="small"
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                </Grid>

                {/* TRACKING */}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="trackingNumber"
                    control={control}
                    rules={shippingDetailValidation.trackingNumber.rules}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        label={shippingDetailValidation.trackingNumber.label}
                        placeholder={
                          shippingDetailValidation.trackingNumber.placeholder
                        }
                        fullWidth
                        size="small"
                        slotProps={{
                          input: {
                            inputMode: "text",
                          },
                        }}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        onChange={(e) => {
                          // allow only alphanumeric (NO spaces, NO special chars)
                          const value = e.target.value
                            .replace(/[^a-zA-Z0-9]/g, "")
                            .slice(0, 50);

                          field.onChange(value);
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* SHIPPING SPEED */}
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name="shippingSpeed"
                    control={control}
                    render={({ field }) => {
                      const selectedOption = ORDER_SHIPPING_OPTIONS.find(
                        (opt) => opt.value === field.value
                      );

                      return (
                        <Stack spacing={1}>
                          <TextField
                            {...field}
                            select
                            disabled
                            label={shippingDetailValidation.shippingSpeed.label}
                            fullWidth
                            size="small"
                          >
                            {ORDER_SHIPPING_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {option.label}
                              </MenuItem>
                            ))}
                          </TextField>

                          {selectedOption?.showDatePicker && (
                            <Controller
                              name="deliveryDate"
                              control={control}
                              rules={{
                                required:
                                  patientInsuranceValidation.deliveryDate
                                    .required,
                                validate: (value) => {
                                  if (!value)
                                    return patientInsuranceValidation
                                      .deliveryDate.required;

                                  const selectedDate = dayjs(value);
                                  const today = dayjs().startOf("day");

                                  return selectedDate.isBefore(today)
                                    ? patientInsuranceValidation.deliveryDate
                                        .minDate
                                    : true;
                                },
                              }}
                              render={({ field, fieldState }) => (
                                <ControlledDatePicker
                                  label={
                                    patientInsuranceValidation.deliveryDate
                                      .label
                                  }
                                  value={field.value}
                                  onChange={field.onChange}
                                  required
                                  disabled={true}
                                  minDate={dayjs()}
                                  error={!!fieldState.error}
                                  helperText={fieldState.error?.message}
                                />
                              )}
                            />
                          )}
                        </Stack>
                      );
                    }}
                  />
                </Grid>

                {/* SHIPPING ADDRESS */}
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name="shippingAddress"
                    control={control}
                    rules={shippingDetailValidation.shippingAddress.rules}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        label={shippingDetailValidation.shippingAddress.label}
                        placeholder={
                          shippingDetailValidation.shippingAddress.placeholder
                        }
                        disabled
                        fullWidth
                        multiline
                        rows={2}
                        size="small"
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </>
          )}
        </Stack>
      </DialogContent>

      {/* FOOTER */}
      <DialogActions sx={{ p: 2 }}>
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>

        <Button variant="contained" onClick={handleSubmit(onSubmit)}>
          Update Status
        </Button>
      </DialogActions>
    </Dialog>
  );
}
