import {
  Alert,
  Box,
  Button,
  Card,
  Grid,
  MenuItem,
  Stack,
  Step,
  StepConnector,
  stepConnectorClasses,
  StepLabel,
  Stepper,
  styled,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import dayjs from "dayjs";
import ControlledDatePicker from "../../../shared-components/ControlledDatePicker";
import {
  addBusinessDays,
  ORDER_FORM_MESSAGES,
  ORDER_SHIPPING_OPTIONS,
} from "../../../constants/orderConstants";
import { patientInsuranceValidation } from "../../../validation/patientInsuranceValidation";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import {
  IconBuilding,
  IconInfoCircle,
  IconTag,
  IconX,
} from "@tabler/icons-react";
import type {
  OrderFormPdfData,
  PatientInfo,
  ProviderInfo,
} from "../types/orderTypes";
import OrderFormPdf from "../OrderDetail/pdfForm/OrderFormPdf";
import {
  formatToDateOnly,
  formatUSCurrency,
  getErrorMessage,
} from "../../../utils/formatters";
import { CreateOrderForm } from "../../../api/Orders/orderService";
import dataConstant from "../../../constants/dataConstants";
import { useNavigate } from "react-router-dom";
import { trackPromise } from "react-promise-tracker";
import { buildOrderFormPdfData } from "../../../utils/order/buildOrderFormPdfData";
import { buildOrderItemBase } from "../../../utils/order/buildOrderItemBase";
import ConfirmActionDialog from "../../../shared-components/ConfirmActionDialog";

type FormValues = {
  expectedDate: string;
  shippingSpeed: string;
  deliveryDate?: string;
  expectedDeliveryDate?: string | null;
  orderFormPdf: File[] | null;
  items: {
    size: string;
    quantity: number;
    orderProductItemGuid?: string | null;
  }[];
  notes?: string | null;
};

interface Props {
  cart: any[];
  serviceInfo: any;
  orderId: string;
  selectedOrderProductSizeDetails: any[];
  providerInfo?: ProviderInfo | null;
  salesRep: string;
  orderNumber: string;
  productDescription?: string;
  patientDetails?: PatientInfo;
}

const CustomConnector = styled(StepConnector)(({ theme }) => ({
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.grey[300],
    borderRadius: 1,
  },
  [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
    backgroundColor: theme.palette.primary.main,
  },
  [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
    backgroundColor: theme.palette.primary.main,
  },
}));

const steps = ["Edit Order", "Review & Submit"];

export default function OrderManagementStepper({
  cart,
  serviceInfo,
  orderId,
  selectedOrderProductSizeDetails,
  providerInfo,
  salesRep,
  orderNumber,
  productDescription,
  patientDetails,
}: Props) {
  type StepIndex = 0 | 1;
  const [activeStep, setActiveStep] = useState<StepIndex>(0);
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const navigate = useNavigate();
  const [openOrderForm, setOpenOrderForm] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [comment, setComment] = useState("");
  const methods = useForm<FormValues>({
    mode: "onChange",
    defaultValues: {
      items:
        Array.isArray(cart) && cart.length > 0
          ? cart.map((item: any) => ({
              size: item.size?.productSizeMappingUnqGUID ?? "",
              quantity: Number(item.quantity ?? 1),
              orderProductItemGuid: item?.unqGUID ?? null,
            }))
          : [{ size: "", quantity: 1, orderProductItemGuid: null }],
      expectedDate: serviceInfo?.expectedServiceDate?.split("T")[0] ?? "",
      expectedDeliveryDate: null,
      shippingSpeed: serviceInfo?.shippingSpeed ?? "",
      deliveryDate: serviceInfo?.deliveryDate ?? "",
      orderFormPdf: null,
      notes: "",
    },
  });

  const { control, handleSubmit, watch, trigger, setValue, getValues } =
    methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const sizeOptions = selectedOrderProductSizeDetails.map((s) => {
    let label = "";
    if (s.width && s.length) label = `${s.length} × ${s.width} ${s.sizeUnit}`;
    else if (s.mmValue) label = `${s.mmValue} mm disc`;
    else if (s.discSize) label = `${s.discSize} cc`;
    return { value: s.unqGUID, label, size: s };
  });

  // Add row: validate existing rows and append a new empty one with null GUID
  const handleAddSize = async () => {
    const allValid = await trigger("items");
    if (!allValid) {
      showSnackbar("Please fill valid values before adding a new row", "error");
      return;
    }
    const items = getValues("items") || [];
    const emptyRow = items.find((it: any) => !it.size);
    if (emptyRow) {
      showSnackbar("Please fill valid values before adding a new row", "error");
      return;
    }
    append({ size: "", quantity: 1, orderProductItemGuid: null });
    setValue("items", getValues("items"), {
      shouldDirty: true,
      shouldValidate: false,
    });
  };

  // Area calculation helper
  const calculateAreaOnly = (size: any) => {
    if (!size) return 0;
    let area = 0;
    const unit = (size.sizeUnit ?? "").toLowerCase();
    switch (unit) {
      case "cm":
        if (size.length && size.width) area = size.length * size.width;
        break;
      case "mm disc":
        if (size.mmValue) {
          const diameterCm = size.mmValue / 10;
          const radiusCm = diameterCm / 2;
          area = Math.PI * radiusCm * radiusCm;
        }
        break;
      case "cc":
        if (size.discSize) area = size.discSize * 10;
        break;
      default:
        area = 0;
    }
    return Number(area.toFixed(2));
  };

  const watchItems =
    useWatch({
      control: methods.control,
      name: "items",
    }) || [];

  const enrichedItems = useMemo(() => {
    return watchItems.map((row) => {
      const found = sizeOptions.find((x) => x.value === row.size);
      if (!found) return { ...row, area: 0, price: 0, itemTotal: 0 };
      const area = calculateAreaOnly(found.size);
      const unitPrice = Number((area * (cart[0]?.nationalASP ?? 0)).toFixed(2));
      const itemTotal = Number((unitPrice * (row.quantity ?? 0)).toFixed(2));
      return { ...row, area, price: unitPrice, itemTotal };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchItems, selectedOrderProductSizeDetails, cart]);

  const totalCoverage = useMemo(
    () =>
      enrichedItems.reduce((sum: number, x: any) => {
        const area = Number(x.area || 0);
        const qty = Number(x.quantity || 0);
        return sum + area * qty;
      }, 0),
    [enrichedItems]
  );

  const totalPrice = useMemo(
    () =>
      enrichedItems.reduce((s: number, x: any) => {
        return s + Number(x.itemTotal || 0);
      }, 0),
    [enrichedItems]
  );

  // Build final payload items — preserve existing GUIDs, new ones get null
  // -----------------------------
  // Pure builder: accepts items
  // -----------------------------
  const buildProductItemsRequest = (items: any[]) => {
    // items expected to be 'enrichedItems' (each has size, quantity, area, price, itemTotal, orderProductItemGuid)
    return (items || []).map((item: any) => {
      const sizeObj =
        selectedOrderProductSizeDetails.find((s) => s.unqGUID === item.size) ??
        null;

      const sizeDesc =
        sizeObj?.width && sizeObj?.length
          ? `${sizeObj.length} × ${sizeObj.width} ${sizeObj.sizeUnit}`
          : sizeObj?.mmValue
          ? `${sizeObj.mmValue} mm disc`
          : sizeObj?.discSize
          ? `${sizeObj.discSize} cc`
          : "";

      return buildOrderItemBase({
        nationalASP: Number(cart[0]?.nationalASP),
        quantity: Number(item?.quantity),
        itemTotal: Number(item?.itemTotal),
        discountPer: Number(cart[0]?.discountRate),
        productId: Number(cart[0]?.productId),
        sizeUnit: sizeObj?.sizeUnit,
        sizeDesc,
        area: Number(item?.area),
        productSizeMappingId: Number(
          sizeObj?.id ?? sizeObj?.productSizeMappingId
        ),
        orderProductItemGuid: item?.orderProductItemGuid,
      });
    });
  };
  const shippingSpeedValue = useWatch({
    control,
    name: "shippingSpeed",
  });

  // -----------------------------
  // pdfData should be derived from current enrichedItems
  // -----------------------------
  const pdfData: OrderFormPdfData = useMemo(() => {
    const productItem = buildProductItemsRequest(enrichedItems);

    return buildOrderFormPdfData({
      productItem,
      firstName: patientDetails?.firstName,
      lastName: patientDetails?.lastName,
      providerInfo,
      salesRep,
      shippingSpeedValue,
      productName: cart[0]?.productName,
      deliveryDate: watch("deliveryDate") || serviceInfo?.deliveryDate,
      notes: watch("notes") || undefined,
    });
  }, [enrichedItems, providerInfo, salesRep, shippingSpeedValue]);
  const buildFormData = (payload: any) => {
    const formData = new FormData();

    // 1. Simple scalar fields
    formData.append("orderId", payload.orderId);
    formData.append("serviceDate", payload.serviceDate);
    formData.append("shippingSpeed", payload.shippingSpeed);
    formData.append("providerGuid", payload.providerGuid ?? "");
    formData.append("facilityGuid", payload.facilityGuid ?? "");

    // 2. Totals object
    formData.append("totals.coverage", payload.totals.coverage.toString());
    formData.append("totals.price", payload.totals.price.toString());
    formData.append("comment", comment ?? "");
    formData.append("deliveryDate", payload.deliveryDate);

    // 3. productItemsRequests — ARRAY
    payload.productItemsRequests.forEach((item: any, index: number) => {
      Object.keys(item).forEach((key) => {
        formData.append(`productItemsRequests[${index}].${key}`, item[key]);
      });
    });
    // 4. OrderDocumentRequests — files array
    if (
      payload.orderDocumentRequests &&
      payload.orderDocumentRequests.length > 0
    ) {
      payload.orderDocumentRequests.forEach((doc: any, index: any) => {
        if (doc.file instanceof File) {
          formData.append(`orderDocumentRequests[${index}].file`, doc.file);
        }
        formData.append(
          `orderDocumentRequests[${index}].documentType`,
          doc.documentType || doc.category
        );

        formData.append(
          `orderDocumentRequests[${index}].uploadedOn`,
          doc.uploadedOn || ""
        );
      });
    }

    return formData;
  };

  const calculateExpectedDeliveryDate = (shippingSpeed: string | null) => {
    if (!shippingSpeed || shippingSpeed === dataConstant.deliveryDateValue) {
      return null;
    }

    let expectedDeliveryData = null;

    switch (shippingSpeed) {
      case "1st_am":
      case "early_next_day":
      case "standard_next_day":
        expectedDeliveryData = addBusinessDays(1);
        break;

      case "standard_2_day":
        expectedDeliveryData = addBusinessDays(3);
        break;

      default:
        expectedDeliveryData = null;
    }

    return expectedDeliveryData
      ? expectedDeliveryData.format(dataConstant.dateFormat.dateFormat)
      : null;
  };

  // -----------------------------
  // onSubmit uses the same pure builder (explicitly passing enrichedItems)
  // -----------------------------
  const onSubmit = async (data: FormValues) => {
    try {
      await trackPromise(
        (async () => {
          const productItemsRequests = buildProductItemsRequest(enrichedItems);
          if (data.shippingSpeed === dataConstant.deliveryDateValue) {
            data.expectedDeliveryDate = formatToDateOnly(data.deliveryDate);
          } else {
            data.expectedDeliveryDate = calculateExpectedDeliveryDate(
              data.shippingSpeed
            );
          }

          const payload = {
            orderId,
            productItemsRequests,
            serviceDate: formatToDateOnly(data.expectedDate),
            shippingSpeed: data.shippingSpeed,
            providerGuid: providerInfo?.providerId ?? null,
            facilityGuid: providerInfo?.facilityId ?? null,
            totals: {
              coverage: Number(totalCoverage.toFixed(2)),
              price: Number(totalPrice.toFixed(2)),
            },
            orderDocumentRequests: data.orderFormPdf,
            comment: comment ?? "",
            deliveryDate: data.expectedDeliveryDate,
          };

          const formData = buildFormData(payload);
          const res = await CreateOrderForm(formData);
          if (String(res?.status) !== dataConstant.APIStatus.Success) {
            const message = res?.message || "Failed to create order form";
            navigate("/orders", {
              state: {
                error: message,
              },
            });
            setOpenOrderForm(false);
            return; // optional but recommended to stop further execution
          }

          navigate("/orders/success", {
            state: { orderId: orderNumber ?? "" },
          });

          setActiveStep(1);
        })()
      );
    } catch (error: any) {
      showSnackbar(getErrorMessage(error), "error");
    }
  };

  const handleNext = async () => {
    // validate Step 1 fields
    if (activeStep === 0 && fields.length === 0) {
      showSnackbar("At least one product size is required", "error");
      return;
    }
    const isValid = await trigger([
      "items",
      "expectedDate",
      "shippingSpeed",
      "deliveryDate",
      "expectedDeliveryDate",
    ]);

    if (!isValid) {
      showSnackbar("Please complete all required fields", "error");
      return;
    }

    // ensure latest items state is flushed
    setValue("items", getValues("items"), {
      shouldDirty: true,
      shouldValidate: true,
    });

    if (activeStep < 1) {
      setActiveStep((prev) => (prev + 1) as StepIndex);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) setActiveStep((prev) => (prev - 1) as StepIndex);
  };

  const stepComponents = [
    // STEP 1 - Edit Order (form)
    <form key="form-step" onSubmit={handleSubmit(onSubmit)}>
      <Stack gap={1} mb={2} mt={1.5}>
        <Typography variant="h5" color="secondary">
          {cart[0]?.productName}
        </Typography>

        <Stack direction="row" alignItems="center" gap={2}>
          <Typography
            variant="caption"
            fontWeight={500}
            color="secondary.light"
            display="flex"
            alignItems="center"
            gap={0.5}
          >
            <IconTag size={16} stroke={1.5} /> {cart[0]?.qCode}
          </Typography>

          <Typography
            variant="caption"
            fontWeight={500}
            color="secondary.light"
            display="flex"
            alignItems="center"
            gap={0.5}
          >
            <IconBuilding size={16} stroke={1.5} /> {cart[0]?.manufactureName}
          </Typography>
        </Stack>
        <Typography variant="body2" color="secondary">
          {productDescription}
        </Typography>
      </Stack>
      <Stack gap={2}>
        {fields?.length === 0 && (
          <Alert
            icon={<IconInfoCircle size={32} stroke={1} />}
            severity="warning"
            sx={{ mx: 2, mb: 2 }}
          >
            At least one product size is required.
          </Alert>
        )}
        {/* Sizes List */}
        {fields.map((field, index) => (
          <Stack direction="row" gap={2} key={field.id} alignItems="stretch">
            {/* SIZE DROPDOWN */}
            <Controller
              control={control}
              rules={{ required: "Size is required" }}
              name={`items.${index}.size`}
              defaultValue={""}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label="Size"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    select: {
                      displayEmpty: true,
                    },
                    inputLabel: {
                      required: true,
                    },
                  }}
                  onChange={(e) => {
                    const newSize = e.target.value;

                    field.onChange(e);
                    setValue(`items.${index}.size`, newSize, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    const items = getValues("items") || [];

                    const existingIndex = items.findIndex(
                      (it: any, i: number) => it.size === newSize && i !== index
                    );

                    if (existingIndex !== -1) {
                      const existingQty = Number(items[existingIndex].quantity);
                      const currentQty = Number(items[index].quantity);

                      setValue(
                        `items.${existingIndex}.quantity`,
                        existingQty + currentQty,
                        { shouldDirty: true, shouldValidate: true }
                      );

                      remove(index);

                      // Force watcher update
                      setValue("items", getValues("items"));
                    }
                  }}
                >
                  <MenuItem value="">Select Size</MenuItem>
                  {sizeOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {/* QUANTITY */}
            <Grid size={{ xs: 4 }}>
              <Controller
                control={control}
                name={`items.${index}.quantity`}
                rules={{ required: true, min: 1 }}
                defaultValue={field.quantity ?? 1}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type="number"
                    label="Quantity"
                    inputProps={{ min: 1 }}
                  />
                )}
              />
            </Grid>

            {/* REMOVE BUTTON */}
            <Stack alignSelf="flex-end">
              <Button
                variant="outlined"
                color="primary"
                sx={{ minWidth: "unset" }}
                onClick={() => {
                  remove(index);
                }}
              >
                <IconX />
              </Button>
            </Stack>
          </Stack>
        ))}

        {/* Add New Size */}
        <Button variant="contained" onClick={handleAddSize}>
          Add Another Size
        </Button>

        <Card
          elevation={0}
          sx={{ bgcolor: "primary.lightest2", p: 2, borderRadius: 2 }}
        >
          <Stack direction="row" gap={2}>
            <Typography variant="body2" flex="1 1 0">
              Total Coverage:
            </Typography>
            <Typography variant="h6">
              {formatUSCurrency(totalCoverage.toFixed(2), false)} cm²
            </Typography>
          </Stack>
          <Stack direction="row" gap={2} mt={1}>
            <Typography variant="body2" flex="1 1 0">
              Total Price:
            </Typography>
            <Typography variant="h5" color="primary">
              {formatUSCurrency(totalPrice.toFixed(2))}
            </Typography>
          </Stack>
        </Card>
      </Stack>

      <Typography variant="h6" mt={3.5}>
        Service Date & Shipping
      </Typography>

      <Grid container spacing={4} pt={3}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="expectedDate"
            control={control}
            rules={{
              required: patientInsuranceValidation.expectedServiceDate.required,
              validate: (value) => {
                const selected = dayjs(value);
                const today = dayjs(serviceInfo?.expectedServiceDate).startOf(
                  "day"
                );
                return selected.isBefore(today)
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
                minDate={dayjs(serviceInfo?.expectedServiceDate)}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <Controller
            name="shippingSpeed"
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
                    onChange={(e) => {
                      field.onChange(e.target.value);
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
                      name="deliveryDate"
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
                          value={field.value ?? ""}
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
        <Grid size={{ xs: 12, sm: 12 }}>
          <Typography variant="h5" mt={1}>
            Note (Optional)
          </Typography>
          <Controller
            name="notes"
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
                fullWidth
                multiline
                rows={2}
                size="small"
                placeholder="Add notes..."
                error={!!fieldState.error}
                helperText={
                  fieldState.error?.message ||
                  `${field.value?.length || 0}/200 characters`
                }
                inputProps={{ maxLength: 200 }}
              />
            )}
          />
        </Grid>
      </Grid>
    </form>,

    // STEP 2 - minimal review / blank placeholder
    <OrderFormPdf
      key="step2"
      pdfData={pdfData}
      // <-- Pass your payload
    />,
    // <div key="step2" />,
  ];
  return (
    <>
      <Stepper
        activeStep={activeStep}
        alternativeLabel
        connector={<CustomConnector />}
        sx={{
          py: 1,
          px: 3,
          overflow: "auto",
          position: "sticky",
          top: 0,
          zIndex: 99,
          backgroundColor: "var(--background-default)",
        }}
      >
        {steps.map((label, index) => (
          <Step key={label}>
            <StepLabel sx={{ cursor: "pointer" }}>
              <Typography
                variant="caption"
                display="block"
                color="primary"
                textTransform="uppercase"
              >
                Step {index + 1}
              </Typography>

              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>

      <FormProvider {...methods}>
        <Stack px={3}>{stepComponents[activeStep]}</Stack>

        <Stack
          direction="row"
          justifyContent="center"
          gap={2}
          mt={4}
          p={3}
          position="sticky"
          bottom={0}
          zIndex={99}
          bgcolor="var(--background-default)"
        >
          <Button
            disabled={activeStep === 0}
            variant="outlined"
            onClick={handleBack}
          >
            Prev
          </Button>

          {activeStep < steps.length - 1 ? (
            <Button variant="contained" onClick={handleNext}>
              Next
            </Button>
          ) : (
            <Button variant="contained" onClick={() => setOpenOrderForm(true)}>
              Submit Order Form
            </Button>
          )}
        </Stack>
      </FormProvider>
      <ConfirmActionDialog
        open={openOrderForm}
        title={ORDER_FORM_MESSAGES.CONFIRM_ORDER_FORM_SUBMISSION.TITLE}
        description={
          <>
            {
              ORDER_FORM_MESSAGES.CONFIRM_ORDER_FORM_SUBMISSION.DESCRIPTION
                .LINE_1
            }
            <br />
            {
              ORDER_FORM_MESSAGES.CONFIRM_ORDER_FORM_SUBMISSION.DESCRIPTION
                .LINE_2
            }
          </>
        }
        comment={comment}
        setComment={setComment}
        isChecked={isChecked}
        setIsChecked={setIsChecked}
        onClose={() => setOpenOrderForm(false)}
        onConfirm={handleSubmit(async (data) => {
          await onSubmit(data);
        })}
      />

      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </>
  );
}
