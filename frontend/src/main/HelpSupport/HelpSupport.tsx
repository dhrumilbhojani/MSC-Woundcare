import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Typography } from "@mui/material";
import PageHeader from "../../shared-components/PageHeader";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { IconCheck, IconCircleCheckFilled, IconX } from "@tabler/icons-react";
import { trackPromise } from "react-promise-tracker";
import dataConstant from "../../constants/dataConstants";
import useSnackState from "../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../shared-components/snackbar/CommonSnackbar";
import urlConstant from "../../constants/urlConstants";
import axiosClient from "../../lib/api";
import { useNavigate } from "react-router-dom";

interface HelpSupportForm {
    subject: string;
    description: string;
}
const HelpSupport = () => {
    const [openSuccess, setOpenSuccess] = useState(false);
    const navigate = useNavigate()
    const [snack, closeSnack, showSnackbar] = useSnackState();
    const {
        control,
        setValue,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<HelpSupportForm>({
        defaultValues: {
            subject: "",
            description: "",
        },
    });
    const onSubmit = (data: HelpSupportForm) => {
        const payload = {
            subject: data.subject,
            description: data.description,
        };
        trackPromise(
            axiosClient.post(urlConstant.helpSupportNotification.CreateHelpSupportNotification, payload)
                .then((response: any) => {
                    if (String(response.status) === dataConstant.APIStatus.Success) {
                        setOpenSuccess(true);
                        setValue("description", "");
                        setValue("subject", "")
                    } else {
                        showSnackbar(response.message || "Failed to submit help & support form.", "error");
                    }
                })
                .catch((error) => {
                    console.error("Error submitting help & support form:", error);
                })
        )
    };

    return (
        <>
            <PageHeader
                title="Help & Support"
                subtitle="Bring your people onboard with one click."
                backPath="/orders"
            />
            <Box
                component="form"
                onSubmit={handleSubmit(onSubmit)}
            >
                <Stack gap={2}>
                    {/* Subject */}
                    <Controller
                        name="subject"
                        control={control}
                        rules={{
                            required: "Subject is required",
                            validate: (value) =>
                                value.trim().length > 0 || "Subject cannot be empty or spaces only",
                            maxLength: {
                                value: 100,
                                message: "Subject must not exceed 100 characters"
                            }
                        }}
                        render={({ field, fieldState }) => (
                            <TextField
                                {...field}
                                label="Subject"
                                placeholder="Enter subject"
                                fullWidth
                                slotProps={{
                                    inputLabel: { required: true },
                                }}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                            />
                        )}
                    />

                    {/* Description */}
                    <Controller
                        name="description"
                        control={control}
                        rules={{
                            required: "Description is required",
                            validate: (value) =>
                                value.trim().length > 0 || "Description cannot be empty or spaces only",
                            maxLength: {
                                value: 1000,
                                message: "Description must not exceed 1000 characters"
                            }
                        }}
                        render={({ field, fieldState }) => (
                            <TextField
                                {...field}
                                label="Description"
                                placeholder="Enter description"
                                fullWidth
                                multiline
                                slotProps={{
                                    inputLabel: { required: true },
                                }}
                                minRows={3}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                            />
                        )}
                    />

                    {/* Submit Button */}
                    <Stack direction="row" justifyContent="flex-end" gap={2}>
                        <Button
                            variant="outlined"
                            onClick={() => navigate(-1)}
                            sx={{
                                px: 4,
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 600,
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSubmitting}
                            sx={{
                                px: 4,
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 600,
                            }}
                        >
                            Submit
                        </Button>
                    </Stack>
                </Stack>
            </Box>
            {/* ✅ Success Dialog */}
            <Dialog
                open={openSuccess}
                onClose={(_, reason) => {
                    if (reason === "backdropClick" || reason === "escapeKeyDown") {
                        return;
                    }
                    setOpenSuccess(false);
                    setValue("description", "");
                    setValue("subject", "")
                }}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 3,
                            position: "relative",
                        },
                    },
                }}
            >
                {/* HEADER */}
                <DialogTitle sx={{ pb: 0 }}>
                    <IconButton onClick={() => { setOpenSuccess(false); setValue("description", ""); setValue("subject", "") }}>
                        <IconX color="var(--primary-main)" size={24} />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ textAlign: "center" }}>
                    <IconCircleCheckFilled size={64} color="var(--success-main)" />
                    <Typography variant="h5" color="secondary">
                        Thank you for contacting us.<br />
                        We will get in touch with you shortly.
                    </Typography>
                </DialogContent>
                {/* FOOTER */}
                <DialogActions sx={{ p: 2, justifyContent: "center" }}>
                    <Button variant="contained" onClick={() => { setOpenSuccess(false); setValue("description", ""); setValue("subject", "") }}>
                        Ok
                    </Button>
                </DialogActions>
            </Dialog>
            <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
        </>
    )
};
export default HelpSupport;