import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  Grid,
  Typography,
  TextField,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Divider,
  Box,
  MenuItem,
  FormHelperText,
  FormControl,
  Autocomplete,
  InputLabel,
} from "@mui/material";
import dayjs from "dayjs";
import { Stack } from "@mui/system";
import {
  APPLICATION_CPT_CODES,
  getSuggestedCPT,
  MAX_APPLICATION_LIMIT,
  ORDER_PLACE_OF_SERVICE,
  PLACE_OF_SERVICE_MAP,
  POS_RULES,
} from "../../../constants/orderConstants";
import type { UserDetail } from "../types/orderTypes";
import type {
  BodyRegion,
  ClinicalField,
  ICD10Code,
  WoundType,
} from "../../../api/Orders/orderType";
import { orderClinicalValidation } from "../../../validation/orderClinicalValidation";
import ControlledDatePicker from "../../../shared-components/ControlledDatePicker";
import { capitalizeFirst, formatUSCurrency } from "../../../utils/formatters";
const checkboxStyles = {
  "& .MuiCheckbox-root": {
    padding: "4px",

    // hover highlight
    "&:hover": {
      backgroundColor: "rgba(0, 0, 0, 0.04)",
      borderRadius: "4px",
    },

    // keyboard focus visible
    "&.Mui-focusVisible": {
      outline: "2px solid var(--primary-main)",
      outlineOffset: "2px",
      borderRadius: "4px",
    },
  },
};

type POSKey = keyof typeof POS_RULES;

const getPOSKey = (value: any): POSKey => {
  return value === "31" || value === "34" ? value : "default";
};
export interface ClinicalValidationStepRef {
  checkApplicationLimit: () => boolean;
}
interface ClinicalValidationStepProps {
  user: UserDetail;
  loadWoundTypeData: (typeId: number | null) => Promise<void>;
  formContext: any;
  woundTypes: WoundType[];
  bodyRegions: BodyRegion[];
  lateralityList: ClinicalField[];
  stageList: ClinicalField[];
  encounterTypeList: ClinicalField[];
  conditionalFieldList: ClinicalField[];
  icd10PrimaryList: ICD10Code[];
  icd10SecondaryList: ICD10Code[];
  matchedRule: any;
  isFieldDisabled: (fieldName: string) => boolean;
}

const ClinicalValidationStep = forwardRef<
  ClinicalValidationStepRef,
  ClinicalValidationStepProps
>(
  (
    {
      loadWoundTypeData,
      woundTypes,
      bodyRegions,
      lateralityList,
      stageList,
      encounterTypeList,
      conditionalFieldList,
      icd10PrimaryList,
      icd10SecondaryList,
      matchedRule,
      isFieldDisabled = () => false,
    },
    ref
  ) => {
    const { control, watch, setValue, trigger } = useFormContext();
    // -----------------------------
    // FORM WATCH
    // -----------------------------
    const {
      wound: {
        wound: { length, width },
        facility: { placeOfService, postOpGlobalPeriod } = {},
      } = {},
    } = watch();
    const posConfig = POS_RULES[getPOSKey(placeOfService)];
    const toBoolean = (v: any) => v === true || v === "true";

    const medicareBRef = useRef<HTMLDivElement>(null); // OR <HTMLDivElement | null>
    const hospiceRef = useRef<HTMLDivElement>(null);
    const postOpRef = useRef<HTMLDivElement>(null);

    const scrollToRef = (ref: React.RefObject<HTMLDivElement | null>) => {
      if (ref.current) {
        ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    // -----------------------------
    // STATE
    // -----------------------------
    const applicationNumber = watch(
      "wound.applicationHistory.applicationNumber"
    );

    // ---- Expose ref to parent (CreateOrder) ----
    useImperativeHandle(ref, () => ({
      checkApplicationLimit() {
        return Number(applicationNumber) + 1 >= MAX_APPLICATION_LIMIT;
      },
    }));

    // -----------------------------
    // AUTO-CALCULATE AREA
    // -----------------------------
    const area = useMemo(() => {
      const a = (parseFloat(length) || 0) * (parseFloat(width) || 0);
      return isNaN(a) || a <= 0 ? "" : a.toFixed(2);
    }, [length, width]);
    useEffect(() => {
      setValue(
        "wound.wound.area",
        area ? formatUSCurrency(area, false) : "",
        {
          shouldDirty: false,
          shouldValidate: area !== "" || length === "" || width === "",
          shouldTouch: false,
        }
      );
    }, [length, width, setValue]);
    return (
      <Box flex="1 1 0" overflow="auto">
        <Typography variant="h5" color="secondary" px={2}>
          Clinical Validation
        </Typography>

        {/* -------------------- WOUND INFORMATION -------------------- */}
        <Typography variant="h6" mb={2} mt={2} px={2}>
          Wound Information
        </Typography>

        <Grid container spacing={2} px={2}>
          {/* Wound Type */}
          <Grid size={12}>
            <Controller
              name="wound.wound.type"
              control={control}
              rules={{ required: orderClinicalValidation.type.required }}
              render={({ field, fieldState }) => (
                <Autocomplete
                  options={woundTypes}
                  disabled={isFieldDisabled("wound.wound.type")}
                  getOptionLabel={(option) => option?.name ?? ""}
                  onChange={async (_, val) => {
                    const newTypeId = val ? Number(val.id) : null;

                    // update form value
                    // field.onChange(newTypeId);

                    // call your async function
                    await loadWoundTypeData(newTypeId);
                  }}
                  value={
                    woundTypes.find((opt) => opt.id === Number(field.value)) ??
                    null
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={orderClinicalValidation.type.label}
                      placeholder={orderClinicalValidation.type.placeholder}
                      required
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              )}
            />
          </Grid>

          {/* Body Region */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="wound.wound.bodyRegion"
              control={control}
              rules={{ required: orderClinicalValidation.bodyRegion.required }}
              render={({ field, fieldState }) => (
                <Autocomplete
                  options={bodyRegions}
                  disabled={isFieldDisabled("wound.wound.bodyRegion")}
                  getOptionLabel={(opt) => opt.region || ""}
                  value={
                    bodyRegions.find((opt) => opt.id === Number(field.value)) ||
                    null
                  }
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  onChange={(_, val) => {
                    field.onChange(val ? val.id : null);

                    // Auto-set regionGroup
                    setValue("wound.wound.regionGroup", val?.regionGroup || "");
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={orderClinicalValidation.bodyRegion.label}
                      placeholder={
                        orderClinicalValidation.bodyRegion.placeholder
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

          {/* Region Group */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="wound.wound.regionGroup"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={orderClinicalValidation.regionGroup.label}
                  placeholder={orderClinicalValidation.regionGroup.placeholder}
                  disabled
                />
              )}
            />
          </Grid>

          {/* Laterality */}
          <Grid size={{ xs: stageList.length > 0 ? 6 : 12 }}>
            <Controller
              name="wound.wound.laterality"
              control={control}
              rules={{ required: orderClinicalValidation.laterality.required }}
              render={({ field, fieldState }) => (
                <Autocomplete
                  fullWidth
                  options={lateralityList}
                  disabled={isFieldDisabled("wound.wound.laterality")}
                  getOptionLabel={(option) => option?.valueDesc || ""}
                  value={
                    lateralityList.find((i) => i.id === Number(field.value)) ||
                    null
                  }
                  onChange={(_, value) => field.onChange(value?.id || "")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={orderClinicalValidation.laterality.label}
                      required
                      placeholder={
                        orderClinicalValidation.laterality.placeholder
                      }
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              )}
            />
          </Grid>

          {/* Stage */}
          {stageList.length > 0 && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="wound.wound.stage"
                control={control}
                rules={{ required: orderClinicalValidation.stage.required }}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    fullWidth
                    disabled={isFieldDisabled("wound.wound.laterality")}
                    options={stageList}
                    getOptionLabel={(option) => option?.valueDesc || ""}
                    value={
                      stageList.find((i) => i.id === Number(field.value)) ||
                      null
                    }
                    isOptionEqualToValue={(opt, val) => opt.id === val.id}
                    onChange={(_, val) => {
                      field.onChange(val ? val.id : null);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={orderClinicalValidation.stage.label}
                        required
                        placeholder={orderClinicalValidation.stage.placeholder}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>
          )}
          {matchedRule && (
            <Grid size={{ xs: 6 }}>
              <Controller
                name={`wound.wound.${matchedRule.name}`}
                control={control}
                rules={{
                  required: `${capitalizeFirst(matchedRule.label)} is required`,
                }}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    fullWidth
                    disabled={isFieldDisabled(
                      `wound.wound.${matchedRule.name}`
                    )}
                    options={conditionalFieldList}
                    getOptionLabel={(option) => option?.valueDesc || ""}
                    value={
                      conditionalFieldList.find(
                        (i) => i.id === Number(field.value)
                      ) || null
                    }
                    isOptionEqualToValue={(opt, val) => opt.id === val.id}
                    onChange={(_, val) => {
                      field.onChange(val ? val.id : null);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={`${matchedRule.label}`}
                        required
                        placeholder={capitalizeFirst(
                          `Please select ${matchedRule?.label}`
                        )}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              />
            </Grid>
          )}
          {/* Encounter Type */}
          <Grid size={{ xs: matchedRule ? 6 : 12 }}>
            <Controller
              name="wound.wound.encounterType"
              control={control}
              rules={{
                required: orderClinicalValidation.encounterType.required,
              }}
              render={({ field, fieldState }) => (
                <Autocomplete
                  fullWidth
                  disabled={isFieldDisabled("wound.wound.encounterType")}
                  options={encounterTypeList}
                  getOptionLabel={(option) => option?.valueDesc || ""}
                  value={
                    encounterTypeList.find(
                      (i) => i.id === Number(field.value)
                    ) || null
                  }
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  onChange={(_, val) => {
                    field.onChange(val ? val.id : null);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={orderClinicalValidation.encounterType.label}
                      required
                      placeholder={
                        orderClinicalValidation.encounterType.placeholder
                      }
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              )}
            />
          </Grid>

          {/* Measurements */}
          {[
            {
              label: "Length (cm)",
              name: "wound.wound.length",
              required: true,
              placeholder: "Enter length",
              requiredMessage: "Length is required",
            },
            {
              label: "Width (cm)",
              name: "wound.wound.width",
              required: true,
              placeholder: "Enter width",
              requiredMessage: "Width is required",
            },
            {
              label: "Depth (cm)",
              name: "wound.wound.depth",
              required: false,
              placeholder: "Enter depth",
              requiredMessage: false,
            },
          ].map((f) => (
            <Grid size={{ xs: 12, sm: 4 }} key={f.name}>
              <Controller
                name={f.name}
                control={control}
                rules={{
                  required: f.required ? `${f.label} is required` : false,
                  validate: (value) => {
                    if (!value && !f.required) return true;
                    if (!value && f.required) return `${f.label} is required`;

                    // Must be integer or decimal with max 2 decimals
                    if (!/^\d+(\.\d{1,2})?$/.test(value))
                      return `${f.label} must be a valid number with max 2 decimals`;

                    const num = Number(value);

                    if (isNaN(num)) return `${f.label} must be a number`;

                    if (num <= 0) return `${f.label} must be greater than 0`;

                    if (num >= 1000)
                      return `${f.label} cannot exceed 3 digits (max 999)`;

                    return true;
                  },
                }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label={f.label}
                    placeholder={f.placeholder}
                    fullWidth
                    slotProps={{
                      input: {
                        inputMode: "decimal",
                      },
                      inputLabel: {
                        required: f.required || false,
                      },
                    }}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow only numbers + decimals
                      if (/^\d*\.?\d{0,2}$/.test(value)) {
                        field.onChange(value);
                      }
                    }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            </Grid>
          ))}

          {/* Area */}
          <Grid size={12}>
            <Controller
              name="wound.wound.area"
              control={control}
              rules={{
                validate: (value) =>
                  parseFloat(value) >= 1 || "Total area must be at least 1 cm²",
              }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Area (cm²)"
                  fullWidth
                  disabled
                  placeholder="To be calculated.."
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
          </Grid>

          {/* -------------------- CPT CODES -------------------- */}

          <Grid size={12}>
            <InputLabel required sx={{ pb: 1 }}>
              Application CPT(s)
            </InputLabel>

            <Grid container size={12} spacing={2}>
              {APPLICATION_CPT_CODES.map(({ key, code }) => {
                const showSuggested = getSuggestedCPT(
                  watch("wound.wound.area"),
                  watch("wound.wound.regionGroup"),
                  code
                );

                return (
                  <Grid size={{ xs: 12, sm: 3 }} key={key}>
                    <Controller
                      name={`wound.wound.cptCodes.${key}`}
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          disabled={isFieldDisabled(
                            `wound.wound.cptCodes.${key}`
                          )}
                          sx={{
                            ...checkboxStyles,
                            "&.Mui-disabled": {
                              cursor: "not-allowed",
                            },
                          }}
                          control={
                            <Checkbox
                              {...field}
                              disabled={isFieldDisabled("wound.wound.cptCodes")}
                              checked={
                                !isFieldDisabled("wound.wound.cptCodes") &&
                                toBoolean(field.value)
                              }
                              onChange={(e) => {
                                if (isFieldDisabled("wound.wound.cptCodes"))
                                  return;

                                field.onChange(e.target.checked);
                                trigger("wound.wound.cptValidation");
                              }}
                            />
                          }
                          label={
                            <Stack direction="row" alignItems="center">
                              <span>{code}</span>

                              {showSuggested && (
                                <span style={{ color: "var(--primary-main)" }}>
                                  &nbsp;(Suggested)
                                </span>
                              )}
                            </Stack>
                          }
                        />
                      )}
                    />
                  </Grid>
                );
              })}
            </Grid>

            {/* Validation Dispatcher */}
            <Controller
              name="wound.wound.cptValidation"
              control={control}
              rules={{
                validate: () => {
                  if (isFieldDisabled("wound.wound.cptCodes")) return true;

                  const selected = APPLICATION_CPT_CODES.some(({ key }) =>
                    toBoolean(watch(`wound.wound.cptCodes.${key}`))
                  );

                  return (
                    selected || orderClinicalValidation.cptValidation.message
                  );
                },
              }}
              render={({ fieldState }) => (
                <>
                  {fieldState.error && (
                    <FormHelperText error style={{ marginTop: 6 }}>
                      {fieldState.error.message}
                    </FormHelperText>
                  )}
                </>
              )}
            />
          </Grid>

          {/* Additional CPT */}
          <Grid size={12}>
            <Controller
              name="wound.wound.cptCodes.additional"
              control={control}
              rules={orderClinicalValidation.cptAdditional.rules}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label={orderClinicalValidation.cptAdditional.label}
                  fullWidth
                  placeholder={
                    orderClinicalValidation.cptAdditional.placeholder
                  }
                  disabled={isFieldDisabled("wound.wound.cptCodes.additional")}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
          </Grid>
          {icd10PrimaryList.length > 0 && (
            <Grid size={{ xs: 12, sm: icd10SecondaryList.length > 0 ? 6 : 12 }}>
              <Controller
                name="wound.wound.icd10Primary"
                control={control}
                rules={{
                  required: orderClinicalValidation.icd10Primary.required,
                }}
                disabled={isFieldDisabled("wound.wound.icd10Primary")}
                render={({ field, fieldState }) => (
                  <Autocomplete<ICD10Code, false, false, false>
                    options={icd10PrimaryList}
                    disabled={isFieldDisabled("wound.wound.icd10Primary")}
                    getOptionLabel={(option) =>
                      `${option.name} - ${option.label}`
                    }
                    isOptionEqualToValue={(option, value) =>
                      option.id === value?.id
                    }
                    value={
                      icd10PrimaryList.find(
                        (item) => item.id === Number(field.value)
                      ) || null
                    }
                    onChange={(_, value) => field.onChange(value?.id ?? null)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={orderClinicalValidation.icd10Primary.label}
                        placeholder={
                          orderClinicalValidation.icd10Primary.placeholder
                        }
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        fullWidth
                        required
                      />
                    )}
                  />
                )}
              />
            </Grid>
          )}

          {icd10SecondaryList.length > 0 && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="wound.wound.icd10Secondary"
                control={control}
                rules={{
                  required: orderClinicalValidation.icd10Secondary.required,
                }}
                render={({ field, fieldState }) => (
                  <Autocomplete<ICD10Code, false, false, false>
                    options={icd10SecondaryList}
                    disabled={isFieldDisabled("wound.wound.icd10Secondary")}
                    getOptionLabel={(option) =>
                      `${option.name} - ${option.label}`
                    }
                    isOptionEqualToValue={(option, value) =>
                      option.id === value?.id
                    }
                    value={
                      icd10SecondaryList.find(
                        (item) => item.id === Number(field.value)
                      ) || null
                    }
                    onChange={(_, value) => field.onChange(value?.id ?? null)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={orderClinicalValidation.icd10Secondary.label}
                        placeholder={
                          orderClinicalValidation.icd10Secondary.placeholder
                        }
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        fullWidth
                        required
                      />
                    )}
                  />
                )}
              />
            </Grid>
          )}
          {/* -------------------- WOUND DURATION -------------------- */}
          <Grid size={{ xs: 12, sm: 12 }}>
            <Controller
              name="wound.wound.dateOfDiagnosis"
              control={control}
              rules={{
                required: orderClinicalValidation.dateOfDiagnosis.required,
                validate: (value) => {
                  if (!value) return true;
                  const selected = dayjs(value);
                  if (selected.isAfter(dayjs(), "day")) {
                    return orderClinicalValidation.dateOfDiagnosis.futureDate;
                  }
                  return true;
                },
              }}
              render={({ field, fieldState }) => (
                <ControlledDatePicker
                  label={orderClinicalValidation.dateOfDiagnosis.label}
                  value={field.value}
                  onChange={field.onChange}
                  required={true}
                  disabled={isFieldDisabled("wound.wound.dateOfDiagnosis")}
                  disableFuture={true}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
          </Grid>

          {/* -------------------- THERAPIES -------------------- */}
          <Grid size={12}>
            <InputLabel sx={{ pb: 1 }}>Previously Used Therapies</InputLabel>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="wound.therapy.startDate"
                  control={control}
                  rules={{
                    required:
                      orderClinicalValidation.startDateConservative.required,
                  }}
                  render={({ field, fieldState }) => (
                    <ControlledDatePicker
                      label={
                        orderClinicalValidation.startDateConservative.label
                      }
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isFieldDisabled("wound.therapy.startDate")}
                      required={true}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="wound.therapy.endDate"
                  control={control}
                  rules={{
                    required:
                      orderClinicalValidation.endDateConservative.required,
                    validate: (value) => {
                      const start = watch("wound.therapy.startDate");
                      if (
                        start &&
                        value &&
                        dayjs(value).isBefore(dayjs(start))
                      ) {
                        return "End Date cannot be earlier than Start Date";
                      }
                      return true;
                    },
                  }}
                  render={({ field, fieldState }) => {
                    const startDate = watch("wound.therapy.startDate");
                    return (
                      <ControlledDatePicker
                        label={
                          orderClinicalValidation.endDateConservative.label
                        }
                        value={field.value}
                        minDate={startDate ? dayjs(startDate) : undefined}
                        onChange={field.onChange}
                        required={true}
                        disabled={isFieldDisabled("wound.therapy.endDate")}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    );
                  }}
                />
              </Grid>
            </Grid>
            <FormGroup sx={{ gap: 1 }}>
              {/* ------------------ REQUIRED CHECKBOX WITH VALIDATION ------------------ */}
              <Controller
                name="wound.therapy.confirmConservativeTherapy"
                control={control}
                rules={{
                  required:
                    orderClinicalValidation.confirmConservativeTherapy.required,
                }}
                render={({ field, fieldState }) => (
                  <FormControl
                    required
                    error={!!fieldState.error}
                    component="fieldset"
                    sx={{ width: "100%" }}
                  >
                    <FormControlLabel
                      sx={checkboxStyles}
                      control={
                        <Checkbox
                          {...field}
                          checked={toBoolean(field.value)}
                          disabled={isFieldDisabled(
                            "wound.therapy.confirmConservativeTherapy"
                          )}
                        />
                      }
                      required
                      label={
                        orderClinicalValidation.confirmConservativeTherapy.label
                      }
                    />

                    {fieldState.error && (
                      <FormHelperText>
                        {fieldState.error.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
              />

              {/* ------------------ NORMAL CHECKBOX (NO VALIDATION) ------------------ */}
              <Controller
                name="wound.therapy.confirmNpwtTherapy"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    sx={checkboxStyles}
                    control={
                      <Checkbox
                        {...field}
                        checked={toBoolean(field.value)}
                        disabled={isFieldDisabled(
                          "wound.therapy.confirmNpwtTherapy"
                        )}
                      />
                    }
                    label={orderClinicalValidation.confirmNpwtTherapy.label}
                  />
                )}
              />

              <Controller
                name="wound.therapy.confirmAdjunctiveTherapy"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    sx={checkboxStyles}
                    control={
                      <Checkbox
                        {...field}
                        checked={toBoolean(field.value)}
                        disabled={isFieldDisabled(
                          "wound.therapy.confirmAdjunctiveTherapy"
                        )}
                      />
                    }
                    label={
                      orderClinicalValidation.confirmAdjunctiveTherapy.label
                    }
                  />
                )}
              />
            </FormGroup>
          </Grid>
        </Grid>

        <Divider sx={{ mt: 2, mb: 2 }} />
        {/* -------------------- APPLICATION HISTORY -------------------- */}

        <Typography variant="h6" mb={2} px={2}>
          Application History
        </Typography>
        <Grid container spacing={2} px={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="wound.applicationHistory.firstApplicationDate"
              control={control}
              rules={{
                required: orderClinicalValidation.firstApplicationDate.required,
                validate: (value) => {
                  if (!value) return true;
                  const selected = dayjs(value);
                  if (selected.isAfter(dayjs(), "day")) {
                    return orderClinicalValidation.firstApplicationDate
                      .futureDate;
                  }
                  return true;
                },
              }}
              render={({ field, fieldState }) => (
                <ControlledDatePicker
                  label={orderClinicalValidation.firstApplicationDate.label}
                  value={field.value}
                  onChange={field.onChange}
                  disableFuture={true}
                  required={true}
                  disabled={isFieldDisabled(
                    "wound.applicationHistory.firstApplicationDate"
                  )}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name="wound.applicationHistory.applicationNumber"
              control={control}
              rules={{
                required: orderClinicalValidation.applicationNumber.required,
                pattern: {
                  value: /^[0-9]+$/, // only digits
                  message: orderClinicalValidation.applicationNumber.pattern,
                },
                // validate: (value) => {
                //   if (Number(value) + 1 > 8) {
                //     return "You have exceeded the maximum number of applications";
                //   }
                //   return true;
                // },
              }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  fullWidth
                  sx={{ px: 2 }}
                  label={orderClinicalValidation.applicationNumber.label}
                  placeholder={
                    orderClinicalValidation.applicationNumber.placeholder
                  }
                  error={!!fieldState.error}
                  helperText={
                    fieldState.error?.message ||
                    orderClinicalValidation.applicationNumber.helperText
                  }
                  disabled={isFieldDisabled(
                    "wound.applicationHistory.applicationNumber"
                  )}
                  slotProps={{
                    htmlInput: {
                      inputMode: "numeric",
                      pattern: "[0-9]*",
                    },
                    inputLabel: {
                      required: true,
                    },
                  }}
                  onChange={(e) => {
                    // remove anything that is not a digit
                    const val = e.target.value.replace(/\D/g, "");
                    field.onChange(val);
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
        <Divider sx={{ mt: 2, mb: 2 }} />
        {/* -------------------- FACILITY INFO -------------------- */}
        <Stack px={2} gap={2}>
          <Typography variant="h6">Facility Information</Typography>

          <Controller
            name="wound.facility.placeOfService"
            control={control}
            defaultValue=""
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                onChange={(data) => {
                  field.onChange(data);
                  const selectedPos = data.target.value;
                  if (selectedPos !== PLACE_OF_SERVICE_MAP.SNF.value) {
                    setValue("wound.facility.medicareDaysInFacility", "");
                  }
                  setTimeout(() => {
                    if (selectedPos === PLACE_OF_SERVICE_MAP.SNF.value) {
                      scrollToRef(medicareBRef);
                    }
                    if (selectedPos === PLACE_OF_SERVICE_MAP.Hospice.value) {
                      scrollToRef(hospiceRef);
                    }
                  }, 0);
                }}
                disabled={isFieldDisabled("wound.facility.placeOfService")}
                label={orderClinicalValidation.placeOfService.label}
                slotProps={{
                  select: { displayEmpty: true },
                }}
              >
                {ORDER_PLACE_OF_SERVICE.map((option) => (
                  <MenuItem
                    key={option.value}
                    value={option.value}
                    disabled={option.value === ""}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          {/* ------------------- Medicare Part B ------------------- */}
          {posConfig.showMedicareB && (
            <FormGroup ref={medicareBRef}>
              <Controller
                name="wound.facility.medicarePartBAuthorized"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    sx={checkboxStyles}
                    control={
                      <Checkbox
                        {...field}
                        disabled={isFieldDisabled(
                          "wound.facility.medicarePartBAuthorized"
                        )}
                        checked={toBoolean(field.value)}
                        onChange={(e) => {
                          const checked = Boolean(e.target.checked);
                          field.onChange(checked);

                          if (!checked)
                            setValue(
                              "wound.facility.medicareDaysInFacility",
                              ""
                            );

                          if (checked) {
                            setTimeout(() => scrollToRef(medicareBRef), 0);
                          }
                        }}
                      />
                    }
                    label={
                      <span>
                        Confirmed patient is under part B benefits{" "}
                        <span style={{ color: "red", fontWeight: 500 }}>
                          (If patient is under part A graft will not be paid as
                          outpatient services)
                        </span>
                      </span>
                    }
                  />
                )}
              />

              {toBoolean(watch("wound.facility.medicarePartBAuthorized")) && (
                <Controller
                  name="wound.facility.medicareDaysInFacility"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (!value) return true;
                      if (!/^[0-9]+$/.test(value))
                        return "Only numeric values are allowed";
                      if (Number(value) > 1000)
                        return "Value cannot exceed 1000";
                      return true;
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      label="Days in Facility"
                      placeholder="Number of Days"
                      fullWidth
                      slotProps={{
                        htmlInput: {
                          inputMode: "numeric",
                          pattern: "[0-9]*",
                        },
                      }}
                      disabled={isFieldDisabled(
                        "wound.facility.medicareDaysInFacility"
                      )}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      onChange={(e) => {
                        // allow digits only
                        const value = e.target.value.replace(/\D/g, "");
                        field.onChange(value);
                      }}
                    />
                  )}
                />
              )}
            </FormGroup>
          )}

          {/* ------------------- Hospice ------------------- */}
          {posConfig.showHospice && (
            <Grid container spacing={2} ref={hospiceRef}>
              <Grid size={{ xs: 12 }}>
                <Controller
                  name="wound.facility.hospiceFamilyConsent"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (value === true || value === "true") {
                        return true;
                      }
                      return orderClinicalValidation.hospiceFamilyConsent
                        .required;
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <FormControl
                      required
                      error={!!fieldState.error}
                      component="fieldset"
                      sx={{ width: "100%" }}
                    >
                      <FormControlLabel
                        sx={checkboxStyles}
                        control={
                          <Checkbox
                            {...field}
                            disabled={isFieldDisabled(
                              "wound.facility.hospiceFamilyConsent"
                            )}
                            checked={toBoolean(field.value)}
                            onChange={(e) => {
                              const checked = Boolean(e.target.checked);
                              field.onChange(checked);

                              if (checked)
                                setTimeout(() => scrollToRef(hospiceRef), 0);
                            }}
                          />
                        }
                        required
                        label={
                          orderClinicalValidation?.hospiceFamilyConsent
                            ?.label || "Family Consent Obtained"
                        }
                      />

                      {fieldState.error && (
                        <FormHelperText>
                          {fieldState.error.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 12 }}>
                <Controller
                  name="wound.facility.hospiceClinicallyNecessary"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (value === true || value === "true") {
                        return true;
                      }
                      return orderClinicalValidation.hospiceClinicallyNecessary
                        .required;
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <FormControl
                      required
                      error={!!fieldState.error}
                      component="fieldset"
                      sx={{ width: "100%" }}
                    >
                      <FormControlLabel
                        sx={checkboxStyles}
                        control={
                          <Checkbox
                            {...field}
                            disabled={isFieldDisabled(
                              "wound.facility.hospiceClinicallyNecessary"
                            )}
                            checked={toBoolean(field.value)}
                            onChange={(e) => {
                              const checked = Boolean(e.target.checked);
                              field.onChange(checked);

                              if (checked)
                                setTimeout(() => scrollToRef(hospiceRef), 0);
                            }}
                          />
                        }
                        required
                        label={
                          orderClinicalValidation?.hospiceClinicallyNecessary
                            ?.label ||
                          "Clinically Necessary per Hospice Guidelines"
                        }
                      />
                      {fieldState.error && (
                        <FormHelperText>
                          {fieldState.error.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>
          )}

          {/* ------------------- Post-Op ------------------- */}
          <Controller
            name="wound.facility.postOpGlobalPeriod"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                sx={checkboxStyles}
                control={
                  <Checkbox
                    {...field}
                    disabled={isFieldDisabled(
                      "wound.facility.postOpGlobalPeriod"
                    )}
                    checked={toBoolean(field.value)}
                    onChange={(e) => {
                      const checked = Boolean(e.target.checked);
                      field.onChange(checked);

                      if (!checked)
                        setValue("wound.facility.previousSurgeryCpt", "");
                      setValue("wound.facility.previousSurgeryDate", "");

                      if (checked) setTimeout(() => scrollToRef(postOpRef), 0);
                    }}
                  />
                }
                label="Patient under Post-Op Global Period"
              />
            )}
          />

          {(postOpGlobalPeriod === true || postOpGlobalPeriod === "true") && (
            <Grid container spacing={2} ref={postOpRef}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="wound.facility.previousSurgeryCpt"
                  control={control}
                  rules={{
                    pattern: {
                      value: /^[0-9]{5}$/,
                      message:
                        orderClinicalValidation.previousSurgeryCpt.pattern,
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={orderClinicalValidation.previousSurgeryCpt.label}
                      placeholder={
                        orderClinicalValidation.previousSurgeryCpt.placeholder
                      }
                      disabled={isFieldDisabled(
                        "wound.facility.previousSurgeryCpt"
                      )}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      slotProps={{
                        htmlInput: {
                          inputMode: "numeric",
                          pattern: "[0-9]*",
                        },
                      }}
                      onChange={(e) => {
                        // remove non-digit characters and limit to 5 digits
                        const value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 5);
                        field.onChange(value);
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="wound.facility.previousSurgeryDate"
                  control={control}
                  rules={{
                    validate: (value) => {
                      if (!value) return true;
                      const selected = dayjs(value);
                      if (selected.isAfter(dayjs(), "day"))
                        return orderClinicalValidation.previousSurgeryDate
                          .futureDate;
                      return true;
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <ControlledDatePicker
                      label={orderClinicalValidation.previousSurgeryDate.label}
                      value={field.value}
                      onChange={field.onChange}
                      required={false}
                      disableFuture={true}
                      disabled={isFieldDisabled(
                        "wound.facility.previousSurgeryDate"
                      )}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>
          )}
        </Stack>
      </Box>
    );
  }
);

export default ClinicalValidationStep;
