import React, { useRef } from "react";
import {
  Drawer,
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  Divider,
} from "@mui/material";
import { IconX } from "@tabler/icons-react";
import DragDropUpload, { type DragDropUploadRef } from "./DragDropUpload";
import { useFormContext } from "react-hook-form";
import dataConstant from "../constants/dataConstants";
import moment from "moment-timezone";
import type { DocumentItem } from "../main/Orders/types/orderTypes";
import { getCurrentDateTimeInCST } from "../utils/formatters";

// Drawer remains clean and fully dynamic
interface CustomDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  btnTitle?: string;
  drawerWidth?: number | string;
  name: string;
  maxFiles?: number;
  maxFileSizeMB?: number;
  acceptedTypes?: string[];
  autoUpload?: boolean;
  onUploadSuccess?: (data: any) => void;
  uploadButtonText?: string;
  documentType?: string;
  children?: React.ReactNode;
  showSnackbar: (
    message: string,
    type: "success" | "error" | "warning"
  ) => void;
  onUpload?: (files: File[]) => void;
  uploadedCount?: number;
  uploadedDocs?: DocumentItem[] | null;
}

const CustomDrawer: React.FC<CustomDrawerProps> = ({
  open,
  onClose,
  title = "Upload Files",
  btnTitle = "Upload Document",
  drawerWidth = 450,
  name,
  maxFiles,
  maxFileSizeMB,
  acceptedTypes,
  autoUpload,
  onUploadSuccess,
  uploadButtonText,
  documentType,
  children,
  showSnackbar,
  onUpload,
  uploadedCount = 0,
  uploadedDocs = null,
}) => {
  const uploadRef = useRef<DragDropUploadRef>(null);
  const { setValue, watch } = useFormContext();

  const handleSaveClick = async () => {
    const files = uploadRef.current?.getFiles() ?? [];
    if (!files.length) {
      showSnackbar("Please upload at least one document", "error");
      return;
    }

    const totalDocuments = uploadedCount + files.length;

    if (maxFiles && totalDocuments > maxFiles) {
      showSnackbar(
        `You can upload maximum ${maxFiles} documents. You already uploaded ${uploadedCount}.`,
        "error"
      );
      return;
    }

    if (autoUpload && onUpload) {
      if (uploadedDocs !== null && uploadedDocs !== undefined) {
        const documentItems = files?.filter(
          (file, index, self) =>
            index === self.findIndex(f => f.name === file.name)
        )?.filter((file) => uploadedDocs?.every(doc => (doc.name !== file.name)))
        const duplicateFileLength = files?.length - documentItems?.length;
        if (duplicateFileLength > 0) {
          showSnackbar(`${duplicateFileLength} files were duplicate and not added again.`, "warning");
          return;
        }
        onUpload?.(documentItems);
      } else {
        onUpload?.(files);
      }
    } else {
      const existingDocsRaw = watch(name);
      let existingDocs: any[] = [];

      if (Array.isArray(existingDocsRaw)) {
        existingDocs = existingDocsRaw;
      } else if (existingDocsRaw && typeof existingDocsRaw === "object") {
        existingDocs = existingDocsRaw.file ? [existingDocsRaw] : [];
      }
      const documentItems = files?.filter(
        (file, index, self) =>
          index === self.findIndex(f => f.name === file.name)
      )?.filter((file) => existingDocs.every(doc => (doc.name !== file.name))).map((file) => ({
        file,
        name: file.name,
        uploadedOn: getCurrentDateTimeInCST(),
        type: file.type,
        documentType: documentType,
      }));
      const duplicateFileLength = files.length - documentItems.length;
      if (duplicateFileLength === 1) {
        showSnackbar(`A file with this name already exists. Please rename the file and try again.`, "warning");
      }
      else if (duplicateFileLength > 1) {
        showSnackbar(`Some files have duplicate names and were not uploaded. Please rename the duplicates and try again.`, "warning");
      }
      const combinedDocs = [...existingDocs, ...documentItems];

      const finalDocs =
        maxFiles && combinedDocs.length > maxFiles
          ? // If more than max files, slice the array and show a snackbar
          (showSnackbar(
            `Only ${maxFiles} documents can uploaded at a time`,
            "error"
          ),
            combinedDocs.slice(0, maxFiles)) // Limit the files to maxFiles
          : combinedDocs;

      // Save locally into RHF only here
      setValue(name, files.length > 0 ? finalDocs : { file: [] }, {
        shouldValidate: true,
      });

      // Optional: upload to API
      if (autoUpload) {
        await uploadRef.current?.upload();
      }

      onClose();
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={(event, reason) => {
        if (reason === "backdropClick") return;
        if (reason === "escapeKeyDown") return;
        onClose();
      }}
      ModalProps={{
        disableEscapeKeyDown: true,
      }}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          p: 0,
        },
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" px={3} py={1.5}>
        <Typography variant="h6">{title}</Typography>
        <IconButton onClick={onClose}>
          <IconX />
        </IconButton>
      </Box>
      <Divider sx={{ mt: 1, mb: 2 }} />
      <Stack flex="1 1 0" px={3} pt={0.5} pb={1.5}>
        <DragDropUpload
          ref={uploadRef}
          name={name}
          btnTitle={btnTitle}
          maxFiles={maxFiles}
          maxFileSizeMB={maxFileSizeMB}
          acceptedTypes={acceptedTypes}
          onUploadSuccess={onUploadSuccess}
          uploadButtonText={uploadButtonText}
        />
      </Stack>
      <Divider sx={{ mt: 1, mb: 1 }} />
      <Stack direction="row" justifyContent="flex-end" gap={2} px={3} pt={1} pb={2}>
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSaveClick}>
          Upload Documents
        </Button>
      </Stack>
    </Drawer>
  );
};

export default CustomDrawer;
