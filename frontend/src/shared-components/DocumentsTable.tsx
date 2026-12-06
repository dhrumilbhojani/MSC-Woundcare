import {
  Paper,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
} from "@mui/material";
import { IconEye, IconDownload, IconTrash } from "@tabler/icons-react";
import { useSelector } from "react-redux";
import { selectUserDetail } from "../redux/slice/UserSlice";

interface DocumentItem {
  file: File;
  name: string;
  uploadedBy: string;
  uploadedOn: string;
  type?: string;
  documentType?: string;
}

interface DocumentsTableProps {
  title: string;
  notFound: string;
  documents: DocumentItem[];
  showTypeColumn?: boolean;
  showDelete?: boolean | ((doc: any) => boolean);
  onView?: (doc: DocumentItem) => void;
  onDownload?: (doc: DocumentItem) => void;
  onDelete?: (doc: DocumentItem) => void;
}

const DocumentsTable = ({
  title,
  notFound,
  documents,
  showTypeColumn = false,
  showDelete = false,
  onView,
  onDownload,
  onDelete,
}: DocumentsTableProps) => {
  const userDetails = useSelector(selectUserDetail);
  return (
    <Paper
      sx={{
        bgcolor: "rgba(232, 237, 251, 0.4)",
        p: 2,
        boxShadow: "none",
        borderRadius: 2,
        border: "1px solid var(--primary-lightest1)",
      }}
    >
      <Typography variant="h5" color="secondary.main">
        {title} ({documents.length})
      </Typography>

      <TableContainer component={Paper} sx={{ mt: 1.5, borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Document</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Uploaded By</TableCell>
              {showTypeColumn && (
                <TableCell sx={{ fontWeight: 600 }}>Doc Type</TableCell>
              )}
              <TableCell sx={{ fontWeight: 600 }}>Uploaded On</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {!Array.isArray(documents) || documents?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showTypeColumn ? 5 : 4}>
                  <Typography color="text.secondary">
                    {notFound ? notFound : "No documents found"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              documents.map((doc, index) => {                
                const canShowDelete =
                  typeof showDelete === "function"
                    ? showDelete(doc)
                    : !!showDelete;

                return (
                  <TableRow key={index}>
                    <TableCell>{doc?.name}</TableCell>
                    <TableCell>{`${userDetails.firstName} ${userDetails.lastName}`}</TableCell>

                    {showTypeColumn && <TableCell>{doc?.type}</TableCell>}

                    <TableCell>{doc?.uploadedOn}</TableCell>

                    <TableCell align="right">
                      {onView && (
                        <IconButton
                          sx={{ py: 0 }}
                          color="primary"
                          onClick={() => onView(doc)}
                        >
                          <IconEye stroke={1.5} />
                        </IconButton>
                      )}
                      {onDownload && (
                        <IconButton
                          sx={{ py: 0 }}
                          color="primary"
                          onClick={() => onDownload(doc)}
                        >
                          <IconDownload stroke={1.5} />
                        </IconButton>
                      )}
                      {canShowDelete && onDelete && (
                        <IconButton
                          sx={{ py: 0 }}
                          color="primary"
                          onClick={() => onDelete(doc)}
                        >
                          <IconTrash stroke={1.5} />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default DocumentsTable;
