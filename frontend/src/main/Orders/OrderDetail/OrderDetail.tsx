import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button, Stack, Typography } from "@mui/material";
import { IconReceipt, IconShoppingCart } from "@tabler/icons-react";
import { trackPromise } from "react-promise-tracker";

import TabsContainer from "./components/TabsContainer";
import PageHeader from "../../../shared-components/PageHeader";

import { FormProvider, useForm } from "react-hook-form";
import { GetOrderDetailByGuid } from "../../../api/Orders/orderService";
import type { OrderData } from "../types/orderTypes";
import { useSelector } from "react-redux";
import {
  selectRolePermissionsList,
  selectUserDetail,
} from "../../../redux/slice/UserSlice";
import dataConstant from "../../../constants/dataConstants";
import { dateTimeFormat, getTextColor } from "../../../utils/formatters";
import OrderManagementDialog from "./OrderManagementDialog";
import { ORDER_WOUND_TYPE_CONDITIONAL_FIELDS } from "../../../constants/orderConstants";
import useSnackState from "../../../shared-components/snackbar/SnackState";
import { ORDER_ERROR_MESSAGES } from "../../../constants/ApiErrorMessageConstants";
import { handleApiError } from "../../../utils/handleApiError";

const OrderDetail = () => {
  const { orderGuid } = useParams();
  const { state } = useLocation();
  const [open, setOpen] = useState(false);
  const [orderData, setOrderData] = useState<OrderData | null>(state || null);
  const [isOrderFormSubmitted, setIsOrderFormSubmitted] =
    useState<boolean>(true);
  const userDetail = useSelector(selectUserDetail);
  const roleRightsPermissions = useSelector(selectRolePermissionsList);
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const navigate = useNavigate();
  const methods = useForm({
    defaultValues: {
      patient: state?.patient || {},
      cart: state?.cart || [],
      orderImages: state?.orderImages || [],
      ivr: state?.ivr || [],
    },
  });

  /* =======================================================
      FETCH ORDER DETAILS (trackPromise)
  ======================================================== */
  useEffect(() => {
    fetchOrderDetails();
  }, [orderGuid]);

  const fetchOrderDetails = async () => {
    if (!orderGuid) return;
    trackPromise(
      GetOrderDetailByGuid(orderGuid)
        .then((res) => {
          if (!res?.data) {
            const message = "Invalid request. Data not found.";
            navigate("/orders", {
              state: {
                error: message,
              },
            });
          }

          const data = res.data;

          setOrderData(data);

          const orderFormPdfDocuments =
            data?.orderImages?.filter(
              (img) => img.documentType === "OrderFormPdf"
            ) ?? [];

          setIsOrderFormSubmitted(orderFormPdfDocuments.length > 0);
          methods.setValue("patient", data?.patient);
          methods.setValue("cart", data?.cart);
          methods.setValue("orderImages", data?.orderImages);

        })
        .catch((error: any) => {
          handleApiError({
            error,
            moduleMessages: ORDER_ERROR_MESSAGES,
            navigate,
            redirectTo: "/orders",
            showSnackbar,
          });
        })
    );
  };
  const matchedRule = ORDER_WOUND_TYPE_CONDITIONAL_FIELDS.find(
    (rule) => rule.value === orderData?.wound?.wound?.woundTypeText
  );
  //On IVR status update
  const onIVRStatusChange = (status: string | undefined) => {
    setOrderData((prev) => (prev ? { ...prev, ivrStatus: status } : prev));
  };

  //On Order status update
  const onOrderStatusChange = (status: string | undefined) => {
    setOrderData((prev) => (prev ? { ...prev, orderStatus: status } : prev));
  };
  /* =======================================================
      UI SECTION
  ======================================================== */
  return (
    <>
      <PageHeader
        title="Order Details"
        subtitle={
          <Stack direction="row" alignItems="center" gap={0.2}>
            <Typography component="span" variant="h6" color="secondary.main">
              Order #{orderData?.orderId}
            </Typography>
            {[dataConstant.roles.admin, dataConstant.roles.orderAdmin].includes(
              userDetail?.roleName
            ) && (
                <>
                  <Typography
                    component="span"
                    color="secondary.light"
                    sx={{ opacity: 0.8, mx: 1 }}
                  >
                    Created on
                  </Typography>

                  <Typography
                    component="span"
                    variant="h6"
                    color="secondary.main"
                  >
                    {dateTimeFormat(orderData?.createdOn ?? "") || "N/A"}
                  </Typography>

                  <Typography
                    component="span"
                    color="secondary.light"
                    sx={{ opacity: 0.8, mx: 1 }}
                  >
                    by
                  </Typography>

                  <Typography
                    component="span"
                    variant="h6"
                    color="secondary.main"
                  >
                    {orderData?.createdBy || "Unknown"}
                  </Typography>
                </>
              )}
          </Stack>
        }
        chips={[
          {
            label: `IVR: ${orderData?.ivrStatus || "Pending"}`,
            color: getTextColor(orderData?.ivrStatus || "Pending"),
            variant: "lightfilled",
            icon: <IconReceipt stroke={1.5} size={20} />,
          },
          {
            label: `Order: ${orderData?.orderStatus || "Pending"}`,
            color: getTextColor(orderData?.orderStatus || "Pending"),
            variant: "lightfilled",
            icon: <IconShoppingCart stroke={1.5} size={20} />,
          },
        ]}
        backPath="/orders"
        rightSection={
          <>
            {roleRightsPermissions?.createOrder &&
              !isOrderFormSubmitted &&
              (orderData?.ivrStatus === "Verified" ||
                orderData?.ivrStatus === "N/A") && (
                <Button
                  onClick={() => setOpen(true)}
                  variant="contained"
                  color="primary"
                >
                  Create Order
                </Button>
              )}
            {roleRightsPermissions?.createOrder && state?.canReorder && (
              <Button
                onClick={() => navigate(`/re-order/${orderGuid}`)}
                variant="contained"
                color="primary"
              >
                Reorder
              </Button>
            )}
          </>
        }
      />

      <FormProvider {...methods}>
        <TabsContainer
          userDetails={userDetail}
          orderDetails={orderData}
          orderGuid={orderGuid}
          roleRightsPermissions={roleRightsPermissions}
          onIVRStatusChange={onIVRStatusChange}
          onOrderStatusChange={onOrderStatusChange}
          refreshOrder={fetchOrderDetails}
          matchedRule={matchedRule}
        />
      </FormProvider>
      {open && (
        <OrderManagementDialog
          open={open}
          onClose={() => setOpen(false)}
          orderDetails={orderData}
          orderGuid={orderGuid}
        />
      )}
    </>
  );
};

export default OrderDetail;
