import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  TextField,
  Button,
  IconButton,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { IconX } from "@tabler/icons-react";

interface ConfirmActionDialogProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  comment: string;
  setComment: (value: string) => void;
  isChecked: boolean;
  setIsChecked: (value: boolean) => void;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  maxCommentLength?: number;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

const ConfirmActionDialog: React.FC<ConfirmActionDialogProps> = ({
  open,
  title,
  description,
  comment,
  setComment,
  isChecked,
  setIsChecked,
  confirmLabel = "Yes, Confirm",
  cancelLabel = "Cancel",
  loading = false,
  maxCommentLength = 200,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      open={open}
      onClose={(reason) => {
        if (reason === "backdropClick") return;
        onClose();
      }}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
        {title}
        <IconButton onClick={onClose}>
          <IconX color="var(--primary-main)" size={24} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ gap: 1.5 }}>
        <Typography textAlign="center" color="secondary">
          {description}
        </Typography>

        <TextField
          fullWidth
          multiline
          minRows={2}
          label="Comment (Optional)"
          placeholder="Enter comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          slotProps={{
            input: {
              inputProps: { maxLength: maxCommentLength },
            },
          }}
          error={comment.length >= maxCommentLength}
          helperText={`${comment.length}/${maxCommentLength} characters`}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
            />
          }
          required
          label="I confirm that all information is accurate and complete."
        />
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
        <Button variant="outlined" onClick={onClose}>
          {cancelLabel}
        </Button>

        <Button
          variant="contained"
          disabled={!isChecked || loading}
          onClick={onConfirm}
        >
          {loading ? "Submitting..." : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmActionDialog;
