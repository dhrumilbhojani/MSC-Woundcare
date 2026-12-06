import { Box, Stack, Typography, Button } from "@mui/material";
import { useState } from "react";
import OrderManagementDialog from "../OrderDetail/OrderManagementDialog";
import type { OrderData } from "../types/orderTypes";

interface Props {
  orderDetails: OrderData | null;
  orderGuid?: string
}

export default function OrderFormCompleteView({ orderDetails, orderGuid }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Stack
        overflow="auto"
        width="100%"
        alignItems="center"
        justifyContent="center"
        gap={2}
        p={2}
      >
        <Box
          component="img"
          src="/orderForm.svg"
          alt="Completed"
          sx={{ width: 300 }}
        />
        <Typography
          align="center"
          variant="h5"
          color="secondary.light"
        >
          Your IVR verification has been completed. You can now proceed to
          submit your order form.
        </Typography>

        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={() => setOpen(true)}
        >
          Create Order Form
        </Button>
      </Stack>

      {/* Dialog */}
      <OrderManagementDialog
        open={open}
        onClose={() => setOpen(false)}
        orderDetails={orderDetails}
        orderGuid={orderGuid}
      />
    </>
  );
}
