import {
  Dialog,
  DialogContent,
  IconButton,
  Box,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import OrderManagementStepper from "../steps/OrderManagementStepper";
import { IconX } from "@tabler/icons-react";

interface Props {
  open: boolean;
  onClose: () => void;
  orderDetails: any;
  orderGuid: any;
}

export default function OrderManagementDialog({
  open,
  onClose,
  orderDetails,
  orderGuid,
}: Props) {
  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason === "backdropClick") return;
        onClose;
      }}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle flexDirection="column" borderBottom="1px solid var(--secondary-lighter)">
        <Typography variant="h4" color="primary" textAlign="center">Order Management</Typography>
        <Typography
          variant="h6"
          color="secondary"
          textAlign="center"
        >
          {orderDetails?.orderId}
        </Typography>

        <IconButton onClick={onClose}>
          <IconX color="var(--primary-main)" size={24} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <OrderManagementStepper
          cart={orderDetails?.cart}
          serviceInfo={orderDetails?.patient?.serviceInfo}
          orderId={orderGuid}
          selectedOrderProductSizeDetails={
            orderDetails.selectedProductDetails[0]
              ?.selectedOrderProductSizeDetails
          }
          providerInfo={orderDetails?.patient?.providerInfo}
          salesRep={orderDetails.patient?.providerInfo?.salesRep}
          orderNumber={orderDetails?.orderId}
          productDescription={
            orderDetails?.selectedProductDetails[0]?.productDescription
          }
          patientDetails={orderDetails?.patient?.patient}
        />
      </DialogContent>
    </Dialog>
  );
}
