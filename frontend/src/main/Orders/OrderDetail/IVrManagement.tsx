import React, { useState } from "react";
import { Typography, Stack, Button, MenuItem, TextField } from "@mui/material";
import { IconEye } from "@tabler/icons-react";
import OrderStatusUpdateDialog from "./components/OrderStatusUpdateDialog";
import DocumentsTable from "../../../shared-components/DocumentsTable";
import { ORDER_IVR_STATUS_OPTION } from "../../../constants/orderConstants";
import { Controller, useForm, useFormContext } from "react-hook-form";
import type { DocumentItem, roleRightsPermissions } from "../types/orderTypes";
import {
  deleteOrderDocument,
  getOrderDocument,
  UpdateIVRStatus,
  UploadDocuments,
  viewOrderDocument,
} from "../../../api/Orders/orderService";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../../shared-components/snackbar/CommonSnackbar";
import { trackPromise } from "react-promise-tracker";
import CustomDrawer from "../../../shared-components/CustomDrawer";
import dataConstant from "../../../constants/dataConstants";
import { useSelector } from "react-redux";
import { selectUserDetail } from "../../../redux/slice/UserSlice";
import { canDeleteDocument } from "../../../utils/documentPermissionHelper";
import { useLocation } from "react-router-dom";
import DocumentPreviewDialog from "../../../shared-components/DocumentPreviewDialog";

interface IvrManagementProps {
  roleRightsPermissions: roleRightsPermissions;
  ivrStatus: string;
  orderId?: string;
  orderGuid?: string;
  onStatusChange?: Function;
  ivrDocuments?: DocumentItem[];
  ivrFormPdfDocuments?: DocumentItem[];
  refreshOrder?: () => void;
}

const IVrManagement: React.FC<IvrManagementProps> = ({
  roleRightsPermissions,
  ivrStatus,
  orderId,
  orderGuid,
  onStatusChange,
  ivrDocuments,
  ivrFormPdfDocuments,
  refreshOrder,
}) => {
  const { watch, setValue, control, handleSubmit, reset } = useFormContext();
  const location = useLocation();
  const pathName = location.pathname;
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const userDetails = useSelector(selectUserDetail);
  const [openDialog, setOpenDialog] = useState(false);
  const [oldStatus, setOldStatus] = useState(watch("IVRStatus") ?? ivrStatus);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewName, setPreviewName] = useState<string>();

  const [newStatus, setNewStatus] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentUserRole = userDetails.roleName;

  /** Called when user selects a new status */
  const handleStatusChange = (value: string) => {
    setNewStatus(value);
    setOpenDialog(true);
  };

  /** When user cancels dialog, revert to previous */
  const handleCancelStatus = () => {
    setValue("IVRStatus", oldStatus, { shouldValidate: true });
    setOpenDialog(false);
  };

  /** Main API handler */
  const handleUpdateStatus = async (formData: any) => {
    trackPromise(
      (async () => {
        try {
          const payload = {
            orderId: orderGuid || "",
            ivrStatus: newStatus,
            email: watch("email") || "",
            comment: formData.comment || "",
            isEmailSentToProvider: formData.notify || false,
          };

          const res = await UpdateIVRStatus(payload);
          if (String(res.status) !== dataConstant.APIStatus.Success) {
            showSnackbar(res?.message, "error");
            return;
          }

          // update UI
          setValue("IVRStatus", newStatus, { shouldValidate: true });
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
              dataConstant.documentUpload.AdminIVRDocType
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
            console.error("Document preview error:", error);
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
            IVR Management
          </Typography>
          {!roleRightsPermissions?.updateOrderStatus &&
            pathName !== "/orders/new" && (
              <Button
                variant="outlined"
                onClick={(doc) =>
                  ivrFormPdfDocuments != undefined &&
                  handleViewDocument(ivrFormPdfDocuments[0])
                }
                startIcon={<IconEye stroke={1.5} />}
              >
                View IVR Form
              </Button>
            )}
        </Stack>
        {/* STATUS SELECT */}
        {roleRightsPermissions?.updateOrderStatus && (
          <Stack direction="row" alignItems="flex-end" gap={2}>
            <Controller
              name="IVRStatus"
              control={control}
              defaultValue={watch("IVRStatus") || ivrStatus || ""}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  select
                  label="IVR Status"
                  fullWidth
                  disabled={location.state?.isReorder ?? false}
                  size="small"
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
                  {ORDER_IVR_STATUS_OPTION.map((option) => (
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
              onClick={(doc) =>
                ivrFormPdfDocuments != undefined &&
                handleViewDocument(ivrFormPdfDocuments[0])
              }
              startIcon={<IconEye stroke={1.5} />}
            >
              View IVR Form
            </Button>
          </Stack>
        )}
        {/* FILE UPLOAD */}
        {(currentUserRole == dataConstant.roles.admin ||
          currentUserRole == dataConstant.roles.orderAdmin) && (
          <Stack gap={2} px={2} alignItems="flex-start" sx={{ mb: 2 }}>
            <Typography variant="h6" color="secondary">
              IVR Documents (Optional)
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
              name="ivr.ivrDoc"
              autoUpload={true}
              maxFiles={
                dataConstant.documentUpload.AdminIVRDocumentMaxFileUploadLimit
              }
              documentType={dataConstant.documentUpload.AdminIVRDocType}
              maxFileSizeMB={10}
              acceptedTypes={["image/jpeg", "image/png", "application/pdf"]}
              onUpload={handleUploadDocuments}
              uploadedCount={ivrDocuments?.length ?? 0}
              uploadedDocs={ivrDocuments}
            >
              <p>This is drawer content.</p>
            </CustomDrawer>
          </Stack>
        )}

        {/* DOCUMENT TABLE */}
        <DocumentsTable
          title="Uploaded Documents"
          notFound="No IVR documents uploaded"
          documents={ivrDocuments ?? []}
          showDelete={(doc) => canDeleteDocument(currentUserRole, doc.roleName)}
          onView={(doc) => handleViewDocument(doc)}
          onDownload={(doc) => handleGetDocument(doc, "Attachment")}
          onDelete={(doc) => handleDeleteDocument(doc)}
        />

        {/* STATUS UPDATE DIALOG */}
        <OrderStatusUpdateDialog
          open={openDialog}
          onClose={handleCancelStatus}
          entityTitle="Update IVR Status"
          referenceNumber={orderId ?? ""}
          currentStatus={oldStatus}
          nextStatus={newStatus}
          notifyLabel="Send notification to Provider"
          onUpdate={handleUpdateStatus}
          control={control}
          handleSubmit={handleSubmit}
          reset={reset}
        />
      </Stack>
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

export default IVrManagement;
