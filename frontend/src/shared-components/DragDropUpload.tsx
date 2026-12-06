import { forwardRef, useImperativeHandle, useState, useEffect } from "react";
import {
  Stack,
  Button,
  Typography,
  InputLabel,
  Box,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Alert,
  ListItemIcon,
  Divider,
} from "@mui/material";
import useSnackState from "./snackbar/SnackState";
import CommonSnackBar from "./snackbar/CommonSnackbar";
import dataConstant from "../constants/dataConstants";
import { IconFile, IconFileTypeDoc, IconFileTypeJpg, IconFileTypePdf, IconFileTypePng, IconFileTypeXls, IconFileTypeZip, IconPhoto, IconX } from "@tabler/icons-react";

export interface DragDropUploadRef {
  getFiles: () => File[];
}
interface DragDropUploadProps {
  name: string;
  btnTitle?: string;
  maxFiles?: number;
  maxFileSizeMB?: number;
  acceptedTypes?: string[];
  onUploadSuccess?: (response: any) => void;
  uploadButtonText?: string;
}

interface LocalFile {
  file: File;
  uid: string;
}

const getFileIcon = (file: File) => {
  if (file.type.startsWith("image/")) {
    return <IconPhoto size={20} />;
  }

  switch (file.type) {
    case "application/pdf":
      return <IconFileTypePdf size={20} />;

    case "application/msword":
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return <IconFileTypeDoc size={20} />;

    case "application/vnd.ms-excel":
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
      return <IconFileTypeXls size={20} />;

    case "application/zip":
    case "application/x-zip-compressed":
      return <IconFileTypeZip size={20} />;

    default:
      return <IconFile size={20} />;
  }
};


const DragDropUpload = forwardRef<DragDropUploadRef, DragDropUploadProps>(
  (
    {
      name,
      btnTitle,
      maxFiles,
      maxFileSizeMB = 10,
      acceptedTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
      onUploadSuccess,
    },
    ref
  ) => {
    const [snack, closeSnack, showSnackbar] = useSnackState();
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previews, setPreviews] = useState<Map<string, string>>(new Map());
    const [localFiles, setLocalFiles] = useState<LocalFile[]>([]);
    const maxFileSize = maxFileSizeMB * 1024 * 1024;

    // Human readable types
    const formatAcceptedTypes = () => {
      const map: Record<string, string> = {
        "image/jpeg": "JPEG",
        "image/png": "PNG",
        "application/pdf": "PDF",
        "application/msword": "DOC",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          "DOCX",
      };
      return acceptedTypes
        .map((type) => {
          if (type === "image/*") return "Images";
          if (type === "application/*") return "Documents";
          return map[type] || type.split("/").pop()?.toUpperCase() || type;
        })
        .filter(Boolean)
        .join(", ");
    };

    // Cleanup object URLs
    useEffect(() => {
      return () => {
        previews.forEach((url) => URL.revokeObjectURL(url));
      };
    }, [previews]);

    const generateUid = (file: File) =>
      `${file.name}-${Date.now()}-${Math.random()}`;

    const validateFileType = (file: File): boolean => {
      const typeMatch = acceptedTypes.some((allowed) => {
        if (allowed.endsWith("/*")) {
          const prefix = allowed.slice(0, -1);
          return file.type.startsWith(prefix);
        }
        return file.type === allowed;
      });
      if (!typeMatch) {
        showSnackbar(
          `Only ${formatAcceptedTypes()} file formats are allowed.`,
          "error"
        );
      }
      return typeMatch;
    };

    const validateFileSize = (file: File): boolean => {
      if (file.size > maxFileSize) {
        showSnackbar(
          `File size is only allowed up to ${maxFileSizeMB}MB`,
          "error"
        );
        return false;
      }
      return true;
    };

    const validateFiles = (incomingFiles: File[]): File[] => {
      return incomingFiles.filter(
        (file) => validateFileType(file) && validateFileSize(file)
      );
    };

    const updateFiles = (newFiles: File[]) => {
      if (
        (maxFiles && localFiles.length >= maxFiles) ||
        (maxFiles && newFiles.length > maxFiles)
      ) {
        showSnackbar(`Only ${maxFiles} documents can be uploaded.`, "error");
        return;
      }

      const remainingSlots =
        (maxFiles ??
          dataConstant.documentUpload.InsuranceCardUploadMaxFileUploadLimit) -
        localFiles.length;
      const filesToAdd = newFiles.slice(0, remainingSlots);
      const wrappedFiles: LocalFile[] = filesToAdd.map((file) => ({
        file,
        uid: generateUid(file),
      }));

      setLocalFiles((prev) => [...prev, ...wrappedFiles]);
    };

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = validateFiles(Array.from(e.dataTransfer.files));
      if (dropped.length > 0) updateFiles(dropped);
    };

    const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = validateFiles(Array.from(e.target.files || []));
      if (selected.length > 0) updateFiles(selected);
      e.target.value = ""; // Reset input
    };

    const removeFile = (uid: string) => {
      const fileObj = localFiles.find((f) => f.uid === uid);
      if (fileObj) {
        const key = `${fileObj.file.name}-${fileObj.file.size}-${fileObj.file.lastModified}`;
        const url = previews.get(key);
        if (url) {
          URL.revokeObjectURL(url);
          setPreviews((prev) => {
            const next = new Map(prev);
            next.delete(key);
            return next;
          });
        }
      }

      setLocalFiles((prev) => prev.filter((f) => f.uid !== uid));
    };

    const getFileIcon = (file) => {
      if (!file) return <IconFile stroke={1.25} size={32} color="var(--secondary-main)" />;

      if (file.type === "image/jpeg")
        return <IconFileTypeJpg stroke={1.25} size={32} color="var(--secondary-main)" />;

      if (file.type === "image/png")
        return <IconFileTypePng stroke={1.25} size={32} color="var(--secondary-main)" />;

      if (file.type === "application/pdf")
        return <IconFileTypePdf stroke={1.25} size={32} color="var(--secondary-main)" />;

      return <IconFile stroke={1.25} size={32} color="var(--secondary-main)" />;
    };


    // Expose upload() method to parent
    useImperativeHandle(ref, () => ({
      getFiles: () => localFiles.map((f) => f.file),
    }));

    return (
      <>
        <InputLabel
          sx={{
            border: "2px dashed",
            borderColor: isDragging ? "primary.main" : "grey.400",
            borderRadius: 2,
            cursor: "pointer",
            transition: "0.3s",
            display: "block",
            "&:hover": { borderColor: "primary.main" },
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <Stack alignItems="center" justifyContent="center" gap={1} p={3}>
            {/* SVG stays the same */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="70"
              height="61"
              viewBox="0 0 70 61"
              fill="none"
            >
              <path
                d="M46.4194 5.7417C46.9089 5.7417 47.3059 6.13896 47.3062 6.62842C47.3062 7.11808 46.9091 7.51611 46.4194 7.51611C42.4076 7.51617 38.7942 10.1148 37.4995 13.8813L37.3813 14.2495C37.252 14.6864 36.815 14.9497 36.3745 14.8696L36.3706 14.8745L36.2778 14.8472C35.8088 14.7071 35.5411 14.2131 35.6812 13.7437C37.0543 9.12987 41.3309 5.74176 46.4194 5.7417Z"
                fill="#323232"
                stroke="#E6E7E8"
                strokeWidth="0.3"
              />
              <path
                d="M56.7343 42.7326H52.3136C51.9067 42.7326 51.5767 42.4026 51.5767 41.9958C51.5767 41.589 51.9067 41.259 52.3136 41.259H56.7343C62.8282 41.259 67.7864 36.3008 67.7864 30.2069C67.7864 24.1131 62.8282 19.1549 56.7343 19.1549H56.628C56.4143 19.1549 56.2112 19.0623 56.0712 18.9007C55.9312 18.7391 55.868 18.5249 55.8986 18.3134C55.9644 17.8545 55.9975 17.3934 55.9975 16.9445C55.9975 11.6632 51.7003 7.36602 46.419 7.36602C44.3644 7.36602 42.405 8.00809 40.7524 9.22327C40.3893 9.49011 39.8735 9.37169 39.6635 8.97223C34.9833 0.0601131 22.759 -1.13669 16.4213 6.61607C13.7515 9.8822 12.7024 14.1309 13.543 18.2718C13.6357 18.7292 13.2857 19.1555 12.821 19.1555H12.5257C6.43188 19.1555 1.47368 24.1137 1.47368 30.2075C1.47368 36.3013 6.43188 41.2595 12.5257 41.2595H16.9465C17.3533 41.2595 17.6833 41.5895 17.6833 41.9963C17.6833 42.4032 17.3533 42.7332 16.9465 42.7332H12.5257C5.61918 42.7332 0 37.114 0 30.2075C0 23.4947 5.30809 17.9981 11.9473 17.6949C11.3237 13.3988 12.5162 9.06536 15.2803 5.6835C22.0657 -2.61762 35.0694 -1.68717 40.5664 7.56918C42.32 6.46976 44.3267 5.893 46.4188 5.893C52.8174 5.893 57.8877 11.3391 57.444 17.7018C64.0221 18.0707 69.2597 23.5383 69.2597 30.2069C69.2597 37.114 63.6405 42.7326 56.734 42.7326L56.7343 42.7326Z"
                fill="#323232"
              />
              <path
                d="M34.5308 23.009C44.7705 23.009 53.1009 31.3396 53.1011 41.5793C53.1011 51.8191 44.7706 60.1497 34.5308 60.1497C24.2912 60.1495 15.9604 51.8191 15.9604 41.5793C15.9606 31.3399 24.2912 23.0092 34.5308 23.009ZM34.5308 24.7834C25.2697 24.7836 17.7351 32.3184 17.7349 41.5793C17.7349 50.8406 25.2697 58.376 34.5308 58.3762C43.792 58.3762 51.3276 50.8406 51.3276 41.5793C51.3274 32.3182 43.7919 24.7834 34.5308 24.7834Z"
                fill="#323232"
                stroke="#E6E7E8"
                stroke-width="0.3"
              />
              <path
                d="M34.8677 34.28C35.2482 34.28 35.5569 34.589 35.5571 34.9695V48.9949C35.5571 49.376 35.2483 49.6843 34.8677 49.6843C34.4872 49.6841 34.1782 49.3754 34.1782 48.9949V34.9695C34.1784 34.5891 34.4873 34.2802 34.8677 34.28Z"
                fill="#323232"
                stroke="#323232"
                stroke-width="0.3"
              />
              <path
                d="M34.3804 34.4834C34.6494 34.214 35.0867 34.2142 35.356 34.4834L39.6714 38.7988C39.9406 39.0682 39.9406 39.5051 39.6714 39.7744L39.6704 39.7734C39.5357 39.9085 39.3589 39.9756 39.1831 39.9756C39.0072 39.9755 38.8302 39.9087 38.6958 39.7744L34.8677 35.9453L31.0405 39.7744L31.0396 39.7734C30.7705 40.0428 30.3342 40.0436 30.0649 39.7744C29.7956 39.5051 29.7956 39.0682 30.0649 38.7988L34.3804 34.4834Z"
                fill="#323232"
                stroke="#323232"
                stroke-width="0.3"
              />
            </svg>

            <Button variant="contained" component="label">
              {btnTitle}
              <input
                type="file"
                multiple
                hidden
                accept={acceptedTypes.join(",")}
                onChange={handleSelectFiles}
              />
            </Button>

            <Typography variant="body2" color="secondary" textAlign="center">
              {isDragging
                ? "Drop files to upload"
                : "Drag & drop files here or click to browse"}
            </Typography>

            <Typography variant="body2" color="secondary" textAlign="center">
              Supported: <strong>{formatAcceptedTypes()}</strong>
              <br />
              Upload Limit: <strong>{maxFiles} files</strong> | Max Size:{" "}
              <strong>{maxFileSizeMB} MB</strong> per file
            </Typography>
          </Stack>
        </InputLabel>

        {/* Selected Files List */}
        {localFiles.length > 0 && (
          <Box mt={4} flex="1 1 0" display="flex" flexDirection="column">
            <Typography variant="h6" color="secondary">
              Selected Files ({localFiles.length}/{maxFiles}):
            </Typography>
            <List sx={{
              flex: "1 1 0",
              overflow: "auto",
              "& .MuiDivider-root": {
                "&:last-child": {
                  opacity: 0,
                }
              }
            }}>
              {localFiles.map(({ file, uid, Index }) => {
                const key = `${file.name}-${file.size}-${file.lastModified}`;
                const previewUrl = previews.get(key);

                return (
                  <>
                    <ListItem
                      key={uid}
                      secondaryAction={
                        <IconButton onClick={() => removeFile(uid)}>
                          <IconX color="var(--secondary-light)" stroke={1.5} />
                        </IconButton>
                      }
                      sx={{
                        px: 1,
                        gap: 1.5,
                      }}
                    >
                      <ListItemIcon>
                        {getFileIcon(file)}
                      </ListItemIcon>
                      <ListItemText
                        primary={file.name}
                        secondary={`${(file.size / 1024 / 1024).toFixed(2)} MB`}
                        sx={{
                          my: 0,
                        }}
                        slotProps={{
                          primary: {
                            typography: "subtitle2",
                            color: "secondary"
                          },
                          secondary: {
                            typography: "body2",
                            color: "secondary.light"
                          }
                        }}
                      />
                    </ListItem>
                    <Divider />
                  </>
                );
              })}
            </List>

            {/* Upload Button - only if endpoint provided */}
            <Box mt={2} textAlign="center">
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
            </Box>
          </Box>
        )}
        <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
      </>
    );
  }
);

export default DragDropUpload;
