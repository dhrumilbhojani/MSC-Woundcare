import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  Stack,
  CircularProgress,
  Button,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { Document, Page, pdfjs } from "react-pdf";
import { IconX } from "@tabler/icons-react";

// REQUIRED worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface DocumentPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  fileUrl?: string;
  fileName?: string;
}

const DocumentPreviewDialog: React.FC<DocumentPreviewDialogProps> = ({
  open,
  onClose,
  fileUrl,
  fileName,
}) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  if (!fileUrl) return null;

  const extension = fileName?.split(".").pop()?.toLowerCase();
  const isPdf = extension === "pdf";
  const isImage = ["jpg", "jpeg", "png"].includes(extension || "");

  /** DOWNLOAD */
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName || "document";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      {/* HEADER */}

      <DialogTitle>
        <IconButton onClick={onClose}>
          <IconX color="var(--primary-main)" size={24} />
        </IconButton>
      </DialogTitle>

      {/* CONTENT */}
      <DialogContent sx={{ height: "80vh", overflowY: "auto" }}>
        {loading && (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{ height: "100%" }}
          >
            <CircularProgress />
          </Stack>
        )}

        {/* PDF */}
        {isPdf && (
          <Box display="flex" flexDirection="column" alignItems="center">
            <Document
              file={fileUrl}
              onLoadSuccess={({ numPages }) => {
                setNumPages(numPages);
                setLoading(false);
              }}
              onLoadError={() => setLoading(false)}
              loading={null}
            >
              {Array.from({ length: numPages }, (_, index) => (
                <Box
                  key={`page_${index + 1}`}
                  sx={{
                    mb: 4,
                    p: 2,
                    bgcolor: "background.paper",
                    boxShadow: 3,
                    borderRadius: 1,
                  }}
                >
                  {/* PAGE NUMBER */}
                  <Page
                    pageNumber={index + 1}
                    width={900}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                  />
                  {/* PAGE NUMBER */}
                  <Typography
                    variant="caption"
                    sx={{
                      mt: 1,
                      color: "text.secondary",
                    }}
                  >
                    Page {index + 1} of {numPages}
                  </Typography>
                </Box>
              ))}
            </Document>
          </Box>
        )}

        {/* IMAGE */}
        {isImage && (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
          >
            <img
              src={fileUrl}
              alt={fileName}
              onLoad={() => setLoading(false)}
              onError={() => setLoading(false)}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
            />
          </Box>
        )}

        {!isPdf && !isImage && !loading && (
          <Typography color="error" align="center">
            Unsupported file type
          </Typography>
        )}
      </DialogContent>

      {/* FOOTER */}
      <DialogActions sx={{ px: 3, py: 1 }}>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={handleDownload}
          sx={{ textTransform: "none", borderRadius: 2, px: 2 }}
        >
          Download
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DocumentPreviewDialog;
