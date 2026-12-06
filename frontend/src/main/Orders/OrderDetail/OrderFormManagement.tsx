import React, { useEffect, useRef, useState } from "react";
import {
  Stack,
  Typography,
  MenuItem,
  Grid,
  TextField,
  Button,
} from "@mui/material";
import { IconEye, IconNotes } from "@tabler/icons-react";
import { Controller, useFormContext } from "react-hook-form";
import OrderStatusUpdateDialog from "./components/OrderStatusUpdateDialog";
import DocumentsTable from "../../../shared-components/DocumentsTable";
import {
  ORDER_SHIPPING_OPTIONS,
  ORDER_STATUS_OPTION,
  TRACKING_RULES,
} from "../../../constants/orderConstants";
import type {
  DocumentItem,
  OrderData,
  ProviderInfo,
  roleRightsPermissions,
  ServiceInfo,
} from "../types/orderTypes";
import { patientInsuranceValidation } from "../../../validation/patientInsuranceValidation";
import { trackPromise } from "react-promise-tracker";
import {
  deleteOrderDocument,
  getOrderDocument,
  UpdateOrderShippingDetails,
  UpdateOrderStatus,
  UploadDocuments,
  viewOrderDocument,
} from "../../../api/Orders/orderService";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import dataConstant from "../../../constants/dataConstants";
import { shippingDetailValidation } from "../../../validation/shippingDetailValidation";
import CustomDrawer from "../../../shared-components/CustomDrawer";
import { canDeleteDocument } from "../../../utils/documentPermissionHelper";
import { useSelector } from "react-redux";
import { selectUserDetail } from "../../../redux/slice/UserSlice";
import OrderFormCompleteView from "../steps/OrderFormCompleteView";
import dayjs from "dayjs";
import ControlledDatePicker from "../../../shared-components/ControlledDatePicker";
import DocumentPreviewDialog from "../../../shared-components/DocumentPreviewDialog";

interface OrderFormManagementProps {
  roleRightsPermissions: roleRightsPermissions;
  orderStatus: string | "";
  ivrStatus?: string | "";
  orderId?: string | "";
  orderGuid?: string | "";
  onStatusChange?: Function;
  serviceInfo: ServiceInfo;
  facilityAddress: ProviderInfo;
  orderDocuments?: DocumentItem[] | [];
  refreshOrder?: () => void;
  orderDetails?: OrderData;
  orderFormPdfDocuments?: DocumentItem[] | [];
}

export function getTrackingUrl(trackingNumber: string | null) {
  if (!trackingNumber) return null;

  const tracking = trackingNumber.trim();

  // UPS — prefix based
  if (tracking.startsWith(TRACKING_RULES.UPS.prefix)) {
    return {
      carrier: TRACKING_RULES.UPS.carrier,
      url: TRACKING_RULES.UPS.url(tracking),
    };
  }

  // FedEx — length range
  if (
    tracking.length >= TRACKING_RULES.FEDEX.minLength &&
    tracking.length <= TRACKING_RULES.FEDEX.maxLength
  ) {
    return {
      carrier: TRACKING_RULES.FEDEX.carrier,
      url: TRACKING_RULES.FEDEX.url(tracking),
    };
  }

  // USPS — length range
  if (
    tracking.length >= TRACKING_RULES.USPS.minLength &&
    tracking.length <= TRACKING_RULES.USPS.maxLength
  ) {
    return {
      carrier: TRACKING_RULES.USPS.carrier,
      url: TRACKING_RULES.USPS.url(tracking),
    };
  }

  // DHL — exact length
  if (tracking.length === TRACKING_RULES.DHL.length) {
    return {
      carrier: TRACKING_RULES.DHL.carrier,
      url: TRACKING_RULES.DHL.url(tracking),
    };
  }

  // Fallback — universal tracker
  return {
    carrier: TRACKING_RULES.FALLBACK.carrier,
    url: TRACKING_RULES.FALLBACK.url(tracking),
  };
}
const OrderFormManagement: React.FC<OrderFormManagementProps> = ({
  roleRightsPermissions = {} as roleRightsPermissions,
  orderStatus,
  ivrStatus,
  orderId,
  orderGuid,
  onStatusChange,
  serviceInfo,
  facilityAddress,
  orderDocuments,
  refreshOrder,
  orderDetails,
  orderFormPdfDocuments,
}) => {
  const {
    watch,
    setValue,
    control,
    handleSubmit,
    reset,
    formState: { isDirty, dirtyFields },
  } = useFormContext();
  const [snack, closeSnack, showSnackbar] = useSnackState();
  // Disable order status when ivrStatus in this list
  const DISABLED_IVR_STATUSES = ["Pending", "Sent to mfg", "Rejected"];
  const isOrderStatusDisabled = DISABLED_IVR_STATUSES.includes(ivrStatus ?? "");
  const uploadedDocuments = watch("orderForm.orderDoc") || orderDocuments;
  const userDetails = useSelector(selectUserDetail);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewName, setPreviewName] = useState<string>();
  // Dialog States
  const [openDialog, setOpenDialog] = useState(false);
  const [oldStatus, setOldStatus] = useState(
    watch("orderStatus") ?? orderStatus
  );
  const [newStatus, setNewStatus] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentUserRole = userDetails.roleName;
  // Autofill page shipping fields from serviceInfo (once)
  const isShippingDirty =
    !!dirtyFields.shippingCarrier ||
    !!dirtyFields.trackingNumber ||
    !!dirtyFields.shippingAddress ||
    !!dirtyFields.deliveryDate;

  useEffect(() => {
    if (!serviceInfo) return;

    setValue("shippingSpeed", serviceInfo?.shippingSpeed ?? "", {
      shouldValidate: true,
      shouldDirty: false,
    });

    setValue(
      "shippingAddress",
      serviceInfo?.shippingAddress ?? facilityAddress?.address ?? "",
      {
        shouldValidate: true,
        shouldDirty: false,
      }
    );

    setValue("shippingCarrier", serviceInfo?.shippingCarrier ?? "", {
      shouldValidate: true,
      shouldDirty: false,
    });

    setValue("trackingNumber", serviceInfo?.trackingNumber ?? "", {
      shouldValidate: true,
      shouldDirty: false,
    });

    setValue("deliveryDate", serviceInfo?.deliveryDate ?? "", {
      shouldValidate: true,
      shouldDirty: false,
    });
  }, [serviceInfo]);

  const selectedOption = ORDER_SHIPPING_OPTIONS.find(
    (opt) => opt.value === serviceInfo?.shippingSpeed
  );
  // When user selects new status
  const handleStatusChange = (value: string) => {
    setOldStatus(orderStatus);
    setNewStatus(value);
    setOpenDialog(true);
  };

  // Cancel inside dialog → revert previous status
  const handleCancelStatus = () => {
    setValue("orderStatus", oldStatus, { shouldValidate: true });
    setOpenDialog(false);
  };

  // Save shipping info from page-level form (not dialog)
  const handleShippingDetail = async (formValues: any) => {
    // formValues come from handleSubmit -> includes shippingCarrier, trackingNumber, shippingSpeed, shippingAddress

    const payload = {
      orderId: orderGuid || "",
      email: watch("email") || "",
      // shipping fields
      shippingCarrier: formValues.shippingCarrier || "",
      trackingNumber: formValues.trackingNumber || "",
      shippingSpeed: formValues.shippingSpeed || "",
      shippingAddress: formValues.shippingAddress || "",
      deliveryDate: formValues.deliveryDate || "",
    };

    // call API (example)
    trackPromise(
      UpdateOrderShippingDetails(payload)
        .then((res) => {
          if (String(res?.status) !== dataConstant.APIStatus.Success) {
            showSnackbar(
              res?.message || "Failed to save shipping info",
              "error"
            );
            return;
          }
          showSnackbar(res?.message || "Shipping info saved", "success");
          reset(
            {
              shippingCarrier: formValues.shippingCarrier,
              trackingNumber: formValues.trackingNumber,
              shippingSpeed: formValues.shippingSpeed,
              shippingAddress: formValues.shippingAddress,
              deliveryDate: formValues.deliveryDate,
            },
            { keepDirty: false }
          );
        })
        .catch((error: any) => {
          showSnackbar(
            error?.response?.data?.message || "Something went wrong",
            "error"
          );
        })
    );
  };

  // Final status update handler (called when dialog submits)
  const handleUpdateStatus = async (dialogFormData: any) => {
    // dialogFormData contains comment, notify, shippingCarrier, trackingNumber, shippingSpeed, shippingAddress (only if dialog form had those)
    trackPromise(
      (async () => {
        try {
          const payload = {
            orderId: orderGuid || "",
            orderFormStatus: newStatus,
            email: watch("email") || "",
            comment: dialogFormData.comment || "",
            isEmailSentToProvider: !!dialogFormData.notify,
            // prefer dialog shipping values if provided (dialog is separate); otherwise use page values
            shippingCarrier:
              dialogFormData.shippingCarrier || watch("shippingCarrier") || "",
            trackingNumber:
              dialogFormData.trackingNumber || watch("trackingNumber") || "",
            shippingSpeed:
              dialogFormData.shippingSpeed || watch("shippingSpeed") || "",
            shippingAddress:
              dialogFormData.shippingAddress || watch("shippingAddress") || "",
            deliveryDate:
              dialogFormData.deliveryDate || watch("deliveryDate") || "",
          };

          const res = await UpdateOrderStatus(payload);

          if (String(res?.status) !== dataConstant.APIStatus.Success) {
            showSnackbar(res?.message || "Failed to update status", "error");
            return;
          }

          // update UI
          reset(
            {
              shippingCarrier: payload.shippingCarrier,
              trackingNumber: payload.trackingNumber,
              shippingSpeed: payload.shippingSpeed,
              shippingAddress: payload.shippingAddress,
              deliveryDate: payload.deliveryDate,
            },
            { keepDirty: false }
          );
          setValue("orderStatus", newStatus, { shouldValidate: true });

          setOldStatus(newStatus);

          if (onStatusChange) {
            onStatusChange(newStatus);
          }

          setOpenDialog(false);
          showSnackbar(res?.message || "Status updated", "success");
        } catch (error: any) {
          showSnackbar(
            error?.response?.data?.message || "Something went wrong!",
            "error"
          );
        }
      })()
    );
  };

  const handleUploadDocuments = async (files: File[]) => {
    trackPromise(
      (async () => {
        try {
          const formData = new FormData();
          formData.append("UnqGuid", orderGuid || "");
          files.forEach((file, index) => {
            formData.append(`OrderDocuments[${index}].File`, file);
            formData.append(
              `OrderDocuments[${index}].DocumentType`,
              dataConstant.documentUpload.AdminOrderDocType
            );
          });

          const uploadedDocRes = await UploadDocuments(formData);
          if (
            String(uploadedDocRes?.status) === dataConstant.APIStatus.Success
          ) {
            refreshOrder?.();
            showSnackbar(
              uploadedDocRes?.message || "Documents uploaded successfully",
              "success"
            );
            setDrawerOpen(false);
          } else {
            showSnackbar(
              uploadedDocRes?.data?.message ||
                "Failed to update document, please try again later.",
              "error"
            );
          }
        } catch (err: any) {
          showSnackbar(err.message || "Failed to upload documents", "error");
        }
      })()
    );
  };

  const handleViewDocument = async (doc: DocumentItem) => {
    try {
      if (!orderId && doc.file) {
        const blobUrl = URL.createObjectURL(doc.file);

        setPreviewUrl(blobUrl);
        setPreviewName(doc.name);
        setPreviewOpen(true);
        return;
      }
      const extension = doc?.name?.split(".").pop()?.toLowerCase();
      trackPromise(
        getOrderDocument(doc.documentPath ?? "")
          .then(async (res) => {
            const sasUrl = res?.bytes?.result;

            if (!sasUrl) {
              showSnackbar("Invalid document URL", "error");
              return;
            }
            setPreviewUrl(sasUrl);
            setPreviewName(doc.name);
            setPreviewOpen(true);
          })
          .catch((error) => {
            showSnackbar("Error while fetching document", "error");
          })
      );
    } catch (error) {
      showSnackbar("Something went wrong while opening document", "error");
    }
  };

  const handleGetDocument = async (doc: DocumentItem, contentType: string) => {
    if (!orderId) {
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
          console.error("View Document Error:", error);
          showSnackbar("Error while fetching the document.", "error");
        })

        .finally(() => {})
    );
  };

  const handleDeleteDocument = async (doc: DocumentItem) => {
    if (!orderId) {
      return;
    }
    trackPromise(
      deleteOrderDocument(doc.id ?? "")
        .then((res) => {
          // SUCCESS CASE
          if (String(res.status) === dataConstant.APIStatus.Success) {
            showSnackbar(res?.message, "success");
            refreshOrder?.();
            return;
          }

          showSnackbar(res?.message || "Unable to view document", "error");
        })

        .catch((error) => {
          console.error("Delete Document Error:", error);
          showSnackbar("Error while deleting the document.", "error");
        })

        .finally(() => {})
    );
  };

  return (
    <Stack overflow="auto" flex="1 1 0">
      <Stack gap={2}>
        <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap">
          <Typography variant="h5" color="primary" flex="1 1 0">
            Order Form Management
          </Typography>
          {!roleRightsPermissions?.updateOrderStatus &&
            orderFormPdfDocuments !== undefined &&
            orderFormPdfDocuments?.length > 0 && (
              <Button
                variant="outlined"
                onClick={(doc) =>
                  handleViewDocument(orderFormPdfDocuments[0])
                }
                startIcon={<IconEye stroke={1.5} />}
              >
                View Order Form
              </Button>
            )}
        </Stack>

        {(ivrStatus === "Verified" || ivrStatus === "N/A") &&
          roleRightsPermissions?.updateOrderStatus === false &&
          orderFormPdfDocuments !== undefined &&
          orderFormPdfDocuments?.length === 0 && (
            <OrderFormCompleteView
              orderDetails={orderDetails}
              orderGuid={orderGuid}
            />
          )}
        {/* Order Status */}
        {roleRightsPermissions?.updateOrderStatus && (
          <Stack direction="row" alignItems="flex-end" gap={2}>
            <Controller
              name="orderStatus"
              control={control}
              defaultValue={watch("orderStatus") || orderStatus || ""}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  select
                  label="Order Status"
                  fullWidth
                  disabled={
                    isOrderStatusDisabled ||
                    orderFormPdfDocuments === undefined ||
                    orderFormPdfDocuments?.length === 0
                  }
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    select: { displayEmpty: true },
                    inputLabel: { required: true },
                  }}
                  onChange={(e) => {
                    const value = e.target.value;
                    handleStatusChange(value);
                  }}
                >
                  {ORDER_STATUS_OPTION.map((option) => (
                    <MenuItem
                      key={option.label}
                      value={option.label}
                      disabled={!option.value}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Button
              variant="outlined"
              fullWidth
              disabled={
                !orderFormPdfDocuments || orderFormPdfDocuments.length === 0
              }
              onClick={(doc) =>
                orderFormPdfDocuments != undefined &&
                handleViewDocument(orderFormPdfDocuments[0])
              }
              startIcon={<IconEye stroke={1.5} />}
              color="primary"
            >
              View Order Form
            </Button>
          </Stack>
        )}

        {/* Shipping Info (page-level) — show when orderStatus === "Confirmed by mfg" */}
        {orderStatus === "Confirmed by mfg" && (
          <>
            <Typography variant="h5" color="secondary" flex="1 1 0">
              Shipping Information
            </Typography>

            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="shippingCarrier"
                  control={control}
                  disabled={!roleRightsPermissions?.updateOrderStatus}
                  rules={shippingDetailValidation.shippingCarrier.rules}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      label={shippingDetailValidation.shippingCarrier.label}
                      placeholder={
                        shippingDetailValidation.shippingCarrier.placeholder
                      }
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="trackingNumber"
                  control={control}
                  rules={shippingDetailValidation.trackingNumber.rules}
                  defaultValue={""}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      label={shippingDetailValidation.trackingNumber.label}
                      placeholder={
                        shippingDetailValidation.trackingNumber.placeholder
                      }
                      disabled={!roleRightsPermissions?.updateOrderStatus}
                      fullWidth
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

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="shippingSpeed"
                  control={control}
                  rules={{
                    required: patientInsuranceValidation.shippingSpeed.required,
                  }}
                  defaultValue=""
                  render={({ field, fieldState }) => {
                    return (
                      <Stack spacing={1}>
                        {/* SHIPPING SPEED */}
                        <TextField
                          {...field}
                          select
                          disabled
                          label={patientInsuranceValidation.shippingSpeed.label}
                          fullWidth
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                          value={field.value ?? ""}
                        >
                          {ORDER_SHIPPING_OPTIONS.map((option) => (
                            <MenuItem key={option.value} value={option.value}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </TextField>

                        {/* DELIVERY DATE (ONLY WHEN REQUIRED) */}
                      </Stack>
                    );
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="shippingAddress"
                  control={control}
                  rules={shippingDetailValidation.shippingAddress.rules}
                  defaultValue={""}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      label={shippingDetailValidation.shippingAddress.label}
                      placeholder={
                        shippingDetailValidation.shippingAddress.placeholder
                      }
                      disabled
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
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
                        value={field.value}
                        onChange={field.onChange}
                        required
                        disabled
                        minDate={dayjs()}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                )}
              </Grid>
            </Grid>
            <Stack direction="row" justifyContent="flex-end" gap={1} mb={2}>
              {roleRightsPermissions?.updateOrderStatus && (
                <>
                  {/* Save shipping info — this submits the page form (not dialog) */}
                  <Button
                    variant="contained"
                    disabled={!isShippingDirty}
                    onClick={handleSubmit(handleShippingDetail)}
                  >
                    Save Shipping Info
                  </Button>
                </>
              )}
              <Button
                onClick={() => {
                  const result = getTrackingUrl(watch("trackingNumber"));
                  if (!result) return;
                  window.open(result.url, "_blank");
                }}
                disabled={watch("trackingNumber") === ""}
                variant="outlined"
              >
                Track Order
              </Button>
            </Stack>
          </>
        )}

        {!orderId && (
          <Stack gap={2} px={2} alignItems="center" sx={{ mb: 2 }}>
            <IconNotes stroke={1} size={48} />
            <Typography variant="h6" color="secondary">
              Please complete your IVR verification process to proceed with the
              order form
            </Typography>
          </Stack>
        )}
        {/* Upload Documents */}
        {/* FILE UPLOAD */}
        {(currentUserRole == dataConstant.roles.admin ||
          currentUserRole == dataConstant.roles.orderAdmin) && (
          <Stack gap={2} px={2} alignItems="flex-start" sx={{ mb: 2 }}>
            <Typography variant="h6" color="secondary">
              Order Documents (Optional)
            </Typography>
            {/* <DragDropUpload name="insurances.insuranceCards" /> */}

            <Button
              variant="contained"
              sx={{ width: "auto" }}
              onClick={() => setDrawerOpen(true)}
            >
              Upload Documents
            </Button>
            <CustomDrawer
              open={drawerOpen}
              showSnackbar={showSnackbar}
              onClose={() => setDrawerOpen(false)}
              title="Upload Documents"
              btnTitle="Upload Documents"
              name="orderForm.orderDoc"
              autoUpload={true}
              maxFiles={
                dataConstant.documentUpload.AdminOrderDocumentMaxFileUploadLimit
              }
              documentType={dataConstant.documentUpload.AdminOrderDocType}
              maxFileSizeMB={10}
              acceptedTypes={["image/jpeg", "image/png", "application/pdf"]}
              onUpload={handleUploadDocuments}
              uploadedCount={orderDocuments?.length ?? 0}
              uploadedDocs={orderDocuments}
            >
              <p>This is drawer content.</p>
            </CustomDrawer>
            <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
          </Stack>
        )}

        {/* DOCUMENT TABLE */}
        <DocumentsTable
          title="Uploaded Documents"
          notFound="No Order documents uploaded"
          documents={uploadedDocuments ?? []}
          showDelete={(doc) => canDeleteDocument(currentUserRole, doc.roleName)}
          onView={(doc) => handleViewDocument(doc)}
          onDownload={(doc) => handleGetDocument(doc, "Attachment")}
          onDelete={(doc) => handleDeleteDocument(doc)}
        />

        {/* STATUS UPDATE DIALOG */}
        <OrderStatusUpdateDialog
          open={openDialog}
          onClose={handleCancelStatus}
          entityTitle="Update Order Status"
          referenceNumber={orderId ?? ""}
          currentStatus={oldStatus}
          nextStatus={newStatus}
          notifyLabel="Send notification to Provider"
          onUpdate={handleUpdateStatus}
          control={control}
          handleSubmit={handleSubmit}
          type="orderForm"
        />
      </Stack>

      {/* Status Update Modal (dialog uses its own internal form) */}
      <OrderStatusUpdateDialog
        open={openDialog}
        onClose={handleCancelStatus}
        entityTitle="Update Order Status"
        referenceNumber={orderId ?? ""}
        currentStatus={oldStatus}
        nextStatus={newStatus}
        notifyLabel="Send notification to Provider"
        onUpdate={handleUpdateStatus}
        control={control}
        handleSubmit={handleSubmit}
        reset={reset}
        type="orderForm"
      />
      <DocumentPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fileUrl={previewUrl}
        fileName={previewName}
      />
      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </Stack>
  );
};

export default OrderFormManagement;
