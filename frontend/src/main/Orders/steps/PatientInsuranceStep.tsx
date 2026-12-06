import {
  Box,
  Grid,
  TextField,
  Typography,
  MenuItem,
  Divider,
  FormControlLabel,
  Radio,
  RadioGroup,
  Checkbox,
  Stack,
  InputLabel,
  Paper,
  Autocomplete,
  Alert,
  Button,
  FormHelperText,
  FormControl,
} from "@mui/material";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import {
  addBusinessDays,
  GENDER_OPTIONS,
  ORDER_PHYSICIAN_STATUS_OPTION,
  ORDER_PLAN_TYPE_OPTIONS,
  ORDER_SHIPPING_OPTIONS,
  RE_ORDER,
} from "../../../constants/orderConstants";
import dayjs from "dayjs";
import type { DocumentItem, UserDetail } from "../types/orderTypes";

import type {
  Facility,
  Insurance,
  Provider,
} from "../../../api/Orders/orderType";
import { patientInsuranceValidation } from "../../../validation/patientInsuranceValidation";
import PhoneNumberInputField from "../../../shared-components/form/PhoneNumberInputField";
import CustomDrawer from "../../../shared-components/CustomDrawer";
import DocumentsTable from "../../../shared-components/DocumentsTable";
import ControlledDatePicker from "../../../shared-components/ControlledDatePicker";
import dataConstant from "../../../constants/dataConstants";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import { trackPromise } from "react-promise-tracker";
import {
  getOrderDocument,
  viewOrderDocument,
} from "../../../api/Orders/orderService";
import DocumentPreviewDialog from "../../../shared-components/DocumentPreviewDialog";
interface PatientInsuranceStepProps {
  user: UserDetail;
  providers: Provider[];
  facilities: Facility[];
  insurances: Insurance[];
  loadFacilityBasedOnProvider: (providerId: string) => void;
  isFieldDisabled: (fieldName: string) => boolean;
  orderMode: string;
  orderGuid?: string;
}

const PatientInsuranceStep = ({
  user,
  providers,
  facilities,
  insurances,
  loadFacilityBasedOnProvider,
  isFieldDisabled = () => false,
  orderMode,
  orderGuid,
}: PatientInsuranceStepProps) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { control, setValue, watch, getValues } = useFormContext();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewName, setPreviewName] = useState<string>();
  const InsuranceCardDocuments: DocumentItem[] =
    watch("orderImages")
      ?.filter((img: any) => img.documentType === "InsuranceCard")
      .map((img: any) => ({
        file: null as unknown as File,
        id: img.unqGUID,
        name: img.documentName,
        uploadedBy: img.createdBy || "Unknown",
        uploadedOn: img.createdOn
          ? new Date(img.createdOn).toLocaleDateString()
          : "N/A",
        type: img.documentType,
        roleName: img.roleName,
        documentPath: img.documentPath,
      })) ?? [];

  const uploadedDocs: DocumentItem[] =
    orderMode === RE_ORDER
      ? InsuranceCardDocuments
      : Array.isArray(watch("patient.insuranceDoc"))
      ? watch("patient.insuranceDoc")
      : [];

  const [snack, closeSnack, showSnackbar] = useSnackState();

  const role = user?.roleName;
  const selectedProviderId = useWatch({
    control,
    name: "patient.providerInfo.providerId",
  });
  // ----------------------------
  // Insurance Watchers
  // ----------------------------
  // const hasSecondary = watch("patient.primaryInsurance.hasSecondaryInsurance");

  const rawValue = watch("patient.primaryInsurance.hasSecondaryInsurance");
  const hasSecondary = rawValue === true || rawValue === "true";
  const secondaryInsuranceRef = useRef<HTMLDivElement>(null);

  const [showSecondaryInsurance, setShowSecondaryInsurance] = useState(
    !!hasSecondary
  );
  const shippingSpeed = watch("patient.serviceInfo.shippingSpeed");
  useEffect(() => {
    if (!shippingSpeed || shippingSpeed === "choose_delivery_date") {
      setValue("patient.serviceInfo.expectedDeliveryDate", null);
      return;
    }

    let expectedDate = null;

    switch (shippingSpeed) {
      case "1st_am":
      case "early_next_day":
      case "standard_next_day":
        expectedDate = addBusinessDays(1);
        break;

      case "standard_2_day":
        expectedDate = addBusinessDays(3);
        break;

      default:
        expectedDate = null;
    }

    setValue(
      "patient.serviceInfo.expectedDeliveryDate",
      expectedDate
        ? expectedDate.format(dataConstant.dateFormat.dateFormat)
        : null,
      { shouldValidate: true }
    );
  }, [shippingSpeed, setValue]);

  useEffect(() => {
    setShowSecondaryInsurance(!!hasSecondary);
  }, [hasSecondary]);

  const primarySubscriber =
    watch("patient.primaryInsurance.subscriber") ?? true;
  const secondarySubscriber =
    watch("patient.secondaryInsurance.subscriber") ?? true;
  const handleSecondaryToggle = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const checked = event.target.checked;
    setShowSecondaryInsurance(checked);
    setValue("patient.primaryInsurance.hasSecondaryInsurance", checked);

    if (!checked) {
      setValue("patient.secondaryInsurance.insuranceId", null);
      setValue("patient.secondaryInsurance.memberId", "");
      setValue("patient.secondaryInsurance.payerPhone", "");
      setValue("patient.secondaryInsurance.subscriberName", "");
      setValue("patient.secondaryInsurance.relationshipToPatient", "");
      setValue("patient.secondaryInsurance.subscriberPhone", "");
      setValue("patient.secondaryInsurance.planType", "");
      setValue("patient.secondaryInsurance.physicianStatus", "");
      setValue("patient.primaryInsurance.hasSecondaryInsurance", "");
    }
  };
  const handleViewDocument = async (doc: DocumentItem) => {
    if (!orderGuid && doc.file) {
      try {
        const blobUrl = URL.createObjectURL(doc.file);
        setPreviewUrl(blobUrl);
        setPreviewName(doc.name);
        setPreviewOpen(true);
      } catch {
        showSnackbar("Unable to open local document", "error");
      }
      return;
    }
    trackPromise(
      (async () => {
        try {
          const res = await getOrderDocument(doc.documentPath ?? "");
          const sasUrl = res?.bytes?.result;
          if (!sasUrl) {
            showSnackbar("Invalid document URL", "error");
            return;
          }
          setPreviewUrl(sasUrl);
          setPreviewName(doc.name);
          setPreviewOpen(true);
        } catch (error) {
          showSnackbar("Error while fetching document", "error");
        }
      })()
    );
  };

  const handleGetDocument = async (doc: DocumentItem, contentType: string) => {
    if (!orderGuid) {
      if (doc.file) {
        const url = URL.createObjectURL(doc.file);

        if (contentType === "Inline") {
          window.open(url, "_blank");
        } else {
          const a = document.createElement("a");
          a.href = url;
          a.download = doc.name || "document";
          a.click();
        }

        return;
      }

      showSnackbar("File not found locally", "error");
      return;
    }
    trackPromise(
      viewOrderDocument(doc.id ?? "", contentType)
        .then((res) => {
          // SUCCESS CASE
          if (String(res.status) === dataConstant.APIStatus.Success) {
            const sasUrl = res.data?.mediaSASUrl;

            if (!sasUrl) {
              showSnackbar("Invalid SAS URL", "error");
              return;
            }

            window.open(sasUrl, "_blank");
            return;
          }

          showSnackbar(res?.message || "Unable to view document", "error");
        })

        .catch((error) => {
          showSnackbar("Error while fetching the document.", "error");
        })

        .finally(() => {})
    );
  };
  return (
    <Box flex="1 1 0" overflow="auto">
      <Typography variant="h5" color="secondary" px={2}>
        Patient & Insurance
      </Typography>
      {/* Provider & Facility */}
      <Typography variant="h6" mb={2} mt={2} px={2}>
        Provider & Facility Information
      </Typography>
      <Grid container spacing={2} px={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.providerInfo.providerId"
            control={control}
            defaultValue=""
            rules={{ required: patientInsuranceValidation.provider.required }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                fullWidth
                disabled={
                  role === "Healthcare Provider" ||
                  isFieldDisabled("patient.providerInfo.providerId")
                }
                label={patientInsuranceValidation.provider.label}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                onChange={async (e) => {
                  const providerId = e.target.value;
                  // Update RHF form value
                  // field.onChange(providerId);
                  // Call your parent function
                  await loadFacilityBasedOnProvider(providerId);
                }}
                slotProps={{
                  inputLabel: { required: true },
                  select: {
                    displayEmpty: true,
                  },
                }}
              >
                <MenuItem value="" disabled>
                  {patientInsuranceValidation.provider.placeholder}
                </MenuItem>
                {providers.map((p: any) => (
                  <MenuItem key={p.unqGUID} value={p.unqGUID}>
                    {p.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.providerInfo.facilityId"
            control={control}
            defaultValue=""
            rules={{ required: patientInsuranceValidation.facility.required }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                label={patientInsuranceValidation.facility.label}
                fullWidth
                disabled={
                  !selectedProviderId ||
                  isFieldDisabled("patient.providerInfo.facilityId")
                }
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={{
                  inputLabel: { required: true },
                  select: {
                    displayEmpty: true,
                  },
                }}
              >
                <MenuItem value="">
                  {patientInsuranceValidation.facility.placeholder}
                </MenuItem>
                {facilities.map((f: any) => (
                  <MenuItem key={f.id} value={f.unqGUID}>
                    {f.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
      </Grid>
      {(orderMode !== RE_ORDER ||
        (orderMode === RE_ORDER && uploadedDocs?.length > 0)) && (
        <Divider sx={{ mt: 2, mb: 2 }} />
      )}
      {/* Upload Box */}
      {orderMode !== RE_ORDER && (
        <Stack gap={2} px={2} alignItems="flex-start" sx={{ mb: 2 }}>
          <Typography variant="h6" color="secondary">
            Document Upload (Optional)
            <Typography variant="body1" color="secondary.light">
              Upload Front / Back insurance cards
            </Typography>
          </Typography>
          {/* <DragDropUpload name="insurances.insuranceCards" /> */}
          <Button
            variant="contained"
            sx={{ width: "auto" }}
            onClick={() => setDrawerOpen(true)}
          >
            Upload Insurance Card
          </Button>
          <CustomDrawer
            open={drawerOpen}
            showSnackbar={showSnackbar}
            onClose={() => setDrawerOpen(false)}
            title="Upload Documents"
            btnTitle="Upload Insurance Card"
            name="patient.insuranceDoc"
            maxFiles={
              dataConstant.documentUpload.InsuranceCardUploadMaxFileUploadLimit
            }
            documentType={dataConstant.documentUpload.InsuranceCardDocType}
            maxFileSizeMB={10}
            acceptedTypes={["image/jpeg", "image/png", "application/pdf"]}
          >
            <p>This is drawer content.</p>
          </CustomDrawer>
          <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
        </Stack>
      )}
      {uploadedDocs?.length > 0 && (
        <DocumentsTable
          title="Uploaded Documents"
          notFound="No documents uploaded"
          documents={uploadedDocs}
          showDelete
          onView={(doc: any) => handleViewDocument(doc)}
          onDownload={(doc) => handleGetDocument(doc, "Attachment")}
          onDelete={
            orderMode !== RE_ORDER
              ? (doc) => {
                  const updatedList = uploadedDocs?.filter(
                    (d: any) => d.name !== doc.name
                  );
                  setValue("patient.insuranceDoc", updatedList, {
                    shouldValidate: true,
                  });
                }
              : undefined
          }
        />
      )}
      <Divider sx={{ mt: 2, mb: 2 }} />
      {/* Patient Info */}
      <Typography variant="h6" mb={2} px={2}>
        Patient Information
      </Typography>
      <Grid container spacing={2} px={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.patient.firstName"
            control={control}
            rules={patientInsuranceValidation.firstName.rules}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={patientInsuranceValidation.firstName.label}
                placeholder={patientInsuranceValidation.firstName.placeholder}
                fullWidth
                slotProps={{
                  inputLabel: { required: true },
                }}
                disabled={isFieldDisabled("patient.patient.firstName")}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.patient.lastName"
            control={control}
            rules={patientInsuranceValidation.lastName.rules}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={patientInsuranceValidation.lastName.label}
                placeholder={patientInsuranceValidation.lastName.placeholder}
                fullWidth
                disabled={isFieldDisabled("patient.patient.lastName")}
                slotProps={{
                  inputLabel: { required: true },
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.patient.dob"
            control={control}
            rules={{
              required: patientInsuranceValidation.dob.required,
              validate: (value) => {
                if (!value) return true; // handled by required
                const selectedDate = dayjs(value);
                if (selectedDate.isAfter(dayjs(), "day")) {
                  return patientInsuranceValidation.dob.futureDate;
                }
                return true;
              },
            }}
            render={({ field, fieldState }) => (
              <ControlledDatePicker
                label={patientInsuranceValidation.dob.label}
                value={field.value}
                onChange={field.onChange}
                required={true}
                disabled={isFieldDisabled("patient.patient.dob")}
                disableFuture={true}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.patient.gender"
            control={control}
            defaultValue=""
            disabled={isFieldDisabled("patient.patient.gender")}
            rules={{ required: patientInsuranceValidation.gender.required }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                label={patientInsuranceValidation.gender.label}
                fullWidth
                defaultValue={""}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                slotProps={{
                  select: {
                    displayEmpty: true,
                  },
                  inputLabel: { required: true },
                }}
              >
                {GENDER_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Controller
            name="patient.patient.address"
            control={control}
            disabled={isFieldDisabled("patient.patient.address")}
            rules={patientInsuranceValidation.address.rules}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={patientInsuranceValidation.address.label}
                placeholder={patientInsuranceValidation.address.placeholder}
                fullWidth
                slotProps={{
                  inputLabel: { required: true },
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <PhoneNumberInputField
            name="patient.patient.phone"
            control={control}
            label="Phone (Optional)"
            required={false}
            disabled={isFieldDisabled("patient.patient.phone")}
            messages={{
              minLength: "Please enter full 10 digit phone number",
              maxLength: "Too many digits entered",
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.patient.email"
            control={control}
            rules={patientInsuranceValidation.email.rules}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label={patientInsuranceValidation.email.label}
                disabled={isFieldDisabled("patient.patient.email")}
                placeholder={patientInsuranceValidation.email.placeholder}
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
      </Grid>
      <Divider sx={{ mt: 2, mb: 2 }} />
      <Typography variant="h6" mb={2} px={2}>
        Service Date & Shipping
      </Typography>
      <Grid container spacing={2} px={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.serviceInfo.expectedServiceDate"
            control={control}
            rules={{
              required: patientInsuranceValidation.expectedServiceDate.required,
              validate: (value) => {
                if (!value)
                  return patientInsuranceValidation.expectedServiceDate
                    .required;
                const selectedDate = dayjs(value);
                // const today = dayjs().startOf("day");
                const today = dayjs(
                  watch("patient.serviceInfo.expectedServiceDate")
                ).startOf("day");
                return selectedDate.isBefore(today)
                  ? patientInsuranceValidation.expectedServiceDate.minDate
                  : true;
              },
            }}
            render={({ field, fieldState }) => (
              <ControlledDatePicker
                label={patientInsuranceValidation.expectedServiceDate.label}
                value={field.value}
                onChange={field.onChange}
                required={true}
                minDate={dayjs()}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.serviceInfo.shippingSpeed"
            control={control}
            rules={{
              required: patientInsuranceValidation.shippingSpeed.required,
            }}
            render={({ field, fieldState }) => {
              const selectedOption = ORDER_SHIPPING_OPTIONS.find(
                (opt) => opt.value === field.value
              );

              return (
                <Stack spacing={1}>
                  <TextField
                    {...field}
                    select
                    label={patientInsuranceValidation.shippingSpeed.label}
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    slotProps={{
                      select: {
                        displayEmpty: true,
                      },
                      inputLabel: { required: true },
                    }}
                  >
                    {ORDER_SHIPPING_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>

                  {/* Dynamic Alert */}
                  {selectedOption?.alertMessage && (
                    <Box fontSize="0.875rem" mt={1}>
                      <Alert severity="info" className="MuiAlert-colorPrimary">
                        {selectedOption.alertMessage}
                      </Alert>
                    </Box>
                  )}

                  {/* Show Date Picker dynamically */}
                  {selectedOption?.showDatePicker && (
                    <Controller
                      name="patient.serviceInfo.deliveryDate"
                      control={control}
                      rules={{
                        required:
                          patientInsuranceValidation.deliveryDate.required,
                        validate: (value) => {
                          if (!value)
                            return patientInsuranceValidation.deliveryDate
                              .required;
                          const selectedDate = dayjs(value);
                          const today = dayjs().startOf("day");
                          return selectedDate.isBefore(today)
                            ? patientInsuranceValidation.deliveryDate.minDate
                            : true;
                        },
                      }}
                      render={({ field, fieldState }) => (
                        <ControlledDatePicker
                          label={patientInsuranceValidation.deliveryDate.label}
                          value={field.value}
                          onChange={field.onChange}
                          required={true}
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
      </Grid>
      <Divider sx={{ mt: 2, mb: 2 }} />
      {/* Primary Insurance */}
      <Typography variant="h6" mb={2} px={2}>
        Primary Insurance
      </Typography>
      <Controller
        name="patient.primaryInsurance.subscriber"
        control={control}
        render={({ field, fieldState }) => {
          const disabled = isFieldDisabled(
            "patient.primaryInsurance.subscriber"
          );

          return (
            <Box mb={2} px={2}>
              <FormControl disabled={disabled} error={!!fieldState.error}>
                <Box display="flex" alignItems="center" gap={1}>
                  <InputLabel required>
                    Is the patient the insurance subscriber?
                  </InputLabel>

                  <RadioGroup
                    row
                    value={field.value ? "true" : "false"}
                    onChange={(e) => {
                      field.onChange(e.target.value === "true");
                      if (e.target.value === "false") {
                        setValue("patient.primaryInsurance.memberId", "");
                      }
                    }}
                    sx={{ gap: "16px !important" }}
                  >
                    <FormControlLabel
                      value="true"
                      control={<Radio />}
                      label="Yes"
                    />
                    <FormControlLabel
                      value="false"
                      control={<Radio />}
                      label="No"
                    />
                  </RadioGroup>
                </Box>

                {fieldState.error && (
                  <FormHelperText>{fieldState.error.message}</FormHelperText>
                )}
              </FormControl>
            </Box>
          );
        }}
      />
      {!primarySubscriber && (
        <Box
          border="1px solid var(--secondary-lightest1)"
          borderRadius={2}
          padding={2}
          mx={2}
          mb={2}
        >
          <Typography variant="h6" mb={1}>
            Subscriber / Responsible Party Information
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Controller
                name="patient.primaryInsurance.subscriberName"
                control={control}
                rules={patientInsuranceValidation.primarySubscriberName.rules}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label={
                      patientInsuranceValidation.primarySubscriberName.label
                    }
                    slotProps={{ inputLabel: { required: true } }}
                    placeholder={
                      patientInsuranceValidation.primarySubscriberName
                        .placeholder
                    }
                    disabled={isFieldDisabled(
                      "patient.primaryInsurance.subscriberName"
                    )}
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Controller
                name="patient.primaryInsurance.relationshipToPatient"
                control={control}
                rules={
                  patientInsuranceValidation.primaryRelationshipToPatient.rules
                }
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label={
                      patientInsuranceValidation.primaryRelationshipToPatient
                        .label
                    }
                    slotProps={{ inputLabel: { required: true } }}
                    placeholder={
                      patientInsuranceValidation.primaryRelationshipToPatient
                        .placeholder
                    }
                    disabled={isFieldDisabled(
                      "patient.primaryInsurance.relationshipToPatient"
                    )}
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 4 }}>
              <PhoneNumberInputField
                name="patient.primaryInsurance.subscriberPhone"
                control={control}
                required={false}
                disabled={isFieldDisabled(
                  "patient.primaryInsurance.subscriberPhone"
                )}
                messages={{
                  minLength: "Please enter full 10 digit phone number",
                  maxLength: "Too many digits entered",
                }}
                label="Phone Number (Optional)"
              />
            </Grid>
          </Grid>
        </Box>
      )}
      <Grid container spacing={2} px={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="patient.primaryInsurance.insuranceId"
            control={control}
            rules={{
              required: patientInsuranceValidation.primaryInsurance.required,
            }}
            render={({ field, fieldState }) => (
              <Autocomplete
                options={insurances}
                getOptionLabel={(option) => option?.name ?? ""}
                disabled={isFieldDisabled(
                  "patient.primaryInsurance.insuranceId"
                )}
                // Determine selected value based on field.value (ID)
                value={
                  insurances.find((ins) => ins.id === Number(field.value)) ??
                  null
                }
                filterOptions={(options, { inputValue }) => {
                  if (!inputValue) return options.slice(0, 100); // limit initial render

                  const terms = inputValue.trim().toLowerCase().split(/\s+/);

                  return options
                    .filter((option) => {
                      const name = option.name.toLowerCase();
                      return terms.some((term) => name.includes(term));
                    })
                    .slice(0, 100); // 👈 limit results for UI performance
                }}
                onChange={(_, selected) => {
                  // Update the field with selected insurance ID
                  field.onChange(selected ? Number(selected.id) : null);

                  // Auto-fill primaryPayerPhone if available
                  setValue(
                    "patient.primaryInsurance.payerPhone",
                    selected?.phoneNo ?? ""
                  );

                  // Optional: loadWoundTypeData(selected ? Number(selected.id) : null);
                }}
                isOptionEqualToValue={(option, value) =>
                  option.id === value?.id
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={patientInsuranceValidation.primaryInsurance.label}
                    placeholder={
                      patientInsuranceValidation.primaryInsurance.placeholder
                    }
                    required
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Controller
            name="patient.primaryInsurance.memberId"
            control={control}
            rules={patientInsuranceValidation.primaryMemberId.rules}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                disabled={isFieldDisabled("patient.primaryInsurance.memberId")}
                label={patientInsuranceValidation.primaryMemberId.label}
                placeholder={
                  patientInsuranceValidation.primaryMemberId.placeholder
                }
                fullWidth
                slotProps={{
                  inputLabel: { required: true },
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <PhoneNumberInputField
            name="patient.primaryInsurance.payerPhone"
            control={control}
            label="Payer Phone (Optional)"
            disabled={isFieldDisabled("patient.primaryInsurance.payerPhone")}
            required={false}
            messages={{
              minLength: "Please enter full 10 digit phone number",
              maxLength: "Too many digits entered",
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.primaryInsurance.planType"
            control={control}
            rules={{ required: patientInsuranceValidation.planType.required }} // optional validation
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                label={patientInsuranceValidation.planType.label}
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                disabled={isFieldDisabled("patient.primaryInsurance.planType")}
                slotProps={{
                  select: {
                    displayEmpty: true,
                  },
                  inputLabel: { required: true },
                }}
              >
                {ORDER_PLAN_TYPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="patient.primaryInsurance.physicianStatus"
            control={control}
            rules={{
              required:
                patientInsuranceValidation.secondaryPhysicianStatus.required,
            }}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                label={
                  patientInsuranceValidation.secondaryPhysicianStatus.label
                }
                fullWidth
                disabled={isFieldDisabled(
                  "patient.secondaryInsurance.physicianStatus"
                )}
                slotProps={{
                  select: {
                    displayEmpty: true,
                  },
                  inputLabel: { required: true },
                }}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              >
                {ORDER_PHYSICIAN_STATUS_OPTION.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
      </Grid>
      <Divider sx={{ mt: 2, mb: 2 }} />
      {/* Secondary Insurance */}

      <Paper
        elevation={0}
        sx={{
          padding: 2,
          bgcolor: "primary.lightest2",
          border: "1px solid",
          borderColor: "primary.lightest1",
          mb: 2,
        }}
      >
        <FormControl
          disabled={isFieldDisabled(
            "patient.primaryInsurance.hasSecondaryInsurance"
          )}
        >
          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                checked={showSecondaryInsurance}
                disabled={isFieldDisabled(
                  "patient.primaryInsurance.hasSecondaryInsurance"
                )}
                onChange={(e) => {
                  if (
                    isFieldDisabled(
                      "patient.primaryInsurance.hasSecondaryInsurance"
                    )
                  )
                    return;
                  const checked = e.target.checked;

                  handleSecondaryToggle(e);
                  if (checked) {
                    setTimeout(() => {
                      secondaryInsuranceRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }, 0);
                  }
                }}
              />
            }
            label="Patient has secondary insurance"
            sx={{
              padding: "4px",

              // Disable cursor + hover when disabled
              "&.Mui-disabled": {
                cursor: "not-allowed",
              },

              "&:not(.Mui-disabled):hover": {
                backgroundColor: "rgba(0,0,0,0.04)",
                borderRadius: "4px",
              },

              "&.Mui-focusVisible": {
                outline: "2px solid var(--primary-main)",
                outlineOffset: "2px",
                borderRadius: "4px",
              },
            }}
          />
        </FormControl>
      </Paper>
      {showSecondaryInsurance && (
        <>
          <Typography variant="h6" mb={2} px={2} ref={secondaryInsuranceRef}>
            Secondary Insurance
          </Typography>
          <Controller
            name="patient.secondaryInsurance.subscriber"
            control={control}
            render={({ field, fieldState }) => {
              const disabled = isFieldDisabled(
                "patient.secondaryInsurance.subscriber"
              );

              return (
                <Box mb={2} px={2}>
                  <FormControl error={!!fieldState.error} disabled={disabled}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <InputLabel required disabled={disabled}>
                        Is the patient the insurance subscriber?
                      </InputLabel>

                      <RadioGroup
                        row
                        value={field.value ? "true" : "false"}
                        onChange={(e) => {
                          if (disabled) return;

                          field.onChange(e.target.value === "true");
                          if (e.target.value === "false") {
                            setValue("patient.secondaryInsurance.memberId", "");
                          }
                        }}
                        sx={{ gap: "16px !important" }}
                      >
                        <FormControlLabel
                          value="true"
                          disabled={disabled}
                          control={<Radio disabled={disabled} />}
                          label="Yes"
                        />
                        <FormControlLabel
                          value="false"
                          disabled={disabled}
                          control={<Radio disabled={disabled} />}
                          label="No"
                        />
                      </RadioGroup>
                    </Box>

                    {fieldState.error && (
                      <FormHelperText>
                        {fieldState.error.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                </Box>
              );
            }}
          />

          {!secondarySubscriber && (
            <Box
              border="1px solid var(--secondary-lightest1)"
              borderRadius={2}
              padding={2}
              mx={2}
              mb={2}
            >
              <Typography variant="h6" mb={1}>
                Secondary Insurance Subscriber Information
              </Typography>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Controller
                    name="patient.secondaryInsurance.subscriberName"
                    control={control}
                    rules={
                      patientInsuranceValidation.secondarySubscriberName.rules
                    }
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        label={
                          patientInsuranceValidation.secondarySubscriberName
                            .label
                        }
                        placeholder={
                          patientInsuranceValidation.secondarySubscriberName
                            .placeholder
                        }
                        disabled={isFieldDisabled(
                          "patient.secondaryInsurance.subscriberName"
                        )}
                        fullWidth
                        slotProps={{ inputLabel: { required: true } }}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                  <Controller
                    name="patient.secondaryInsurance.relationshipToPatient"
                    control={control}
                    rules={
                      patientInsuranceValidation.secondaryRelationshipToPatient
                        .rules
                    }
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        label={
                          patientInsuranceValidation
                            .secondaryRelationshipToPatient.label
                        }
                        disabled={isFieldDisabled(
                          "patient.secondaryInsurance.relationshipToPatient"
                        )}
                        slotProps={{ inputLabel: { required: true } }}
                        placeholder={
                          patientInsuranceValidation
                            .secondaryRelationshipToPatient.placeholder
                        }
                        fullWidth
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
          <Grid container spacing={2} px={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Controller
                name="patient.secondaryInsurance.insuranceId"
                control={control}
                rules={{
                  required:
                    patientInsuranceValidation.secondaryInsurance.required,
                }}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    options={insurances}
                    disabled={isFieldDisabled(
                      "patient.secondaryInsurance.insuranceId"
                    )}
                    getOptionLabel={(option) => option?.name ?? ""}
                    // Determine selected value based on field.value (ID)
                    value={
                      insurances.find(
                        (ins) => ins.id === Number(field.value)
                      ) ?? null
                    }
                    filterOptions={(options, { inputValue }) => {
                      if (!inputValue) return options.slice(0, 100); // limit initial render

                      const terms = inputValue
                        .trim()
                        .toLowerCase()
                        .split(/\s+/);

                      return options
                        .filter((option) => {
                          const name = option.name.toLowerCase();
                          return terms.some((term) => name.includes(term));
                        })
                        .slice(0, 100); // ?? limit results for UI performance
                    }}
                    onChange={(_, selected) => {
                      // Update the field with selected insurance ID
                      field.onChange(selected ? Number(selected.id) : null);

                      // Auto-fill primaryPayerPhone if available
                      setValue(
                        "patient.secondaryInsurance.payerPhone",
                        selected?.phoneNo ?? ""
                      );

                      // Optional: loadWoundTypeData(selected ? Number(selected.id) : null);
                    }}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value?.id
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={
                          patientInsuranceValidation.secondaryInsurance.label
                        }
                        placeholder={
                          patientInsuranceValidation.secondaryInsurance
                            .placeholder
                        }
                        required
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Controller
                name="patient.secondaryInsurance.memberId"
                control={control}
                rules={patientInsuranceValidation.secondaryMemberId.rules}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label={patientInsuranceValidation.secondaryMemberId.label}
                    placeholder={
                      patientInsuranceValidation.secondaryMemberId.placeholder
                    }
                    disabled={isFieldDisabled(
                      "patient.secondaryInsurance.memberId"
                    )}
                    fullWidth
                    slotProps={{ inputLabel: { required: true } }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <PhoneNumberInputField
                name="patient.secondaryInsurance.payerPhone"
                control={control}
                label="Payer Phone (Optional)"
                required={false}
                disabled={isFieldDisabled(
                  "patient.secondaryInsurance.payerPhone"
                )}
                messages={{
                  minLength: "Please enter full 10 digit phone number",
                  maxLength: "Too many digits entered",
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="patient.secondaryInsurance.planType"
                control={control}
                rules={{
                  required:
                    patientInsuranceValidation.secondaryPlanType.required,
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label={patientInsuranceValidation.secondaryPlanType.label}
                    fullWidth
                    disabled={isFieldDisabled(
                      "patient.secondaryInsurance.planType"
                    )}
                    slotProps={{
                      inputLabel: { required: true },
                      select: { displayEmpty: true },
                    }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    {ORDER_PLAN_TYPE_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="patient.secondaryInsurance.physicianStatus"
                control={control}
                rules={{
                  required:
                    patientInsuranceValidation.secondaryPhysicianStatus
                      .required,
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label={
                      patientInsuranceValidation.secondaryPhysicianStatus.label
                    }
                    fullWidth
                    disabled={isFieldDisabled(
                      "patient.secondaryInsurance.physicianStatus"
                    )}
                    slotProps={{
                      inputLabel: { required: true },
                      select: { displayEmpty: true },
                    }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  >
                    {ORDER_PHYSICIAN_STATUS_OPTION.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
          </Grid>
        </>
      )}
      <DocumentPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fileUrl={previewUrl}
        fileName={previewName}
      />
      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </Box>
  );
};

export default PatientInsuranceStep;
