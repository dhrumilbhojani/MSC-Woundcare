import { useNavigate,  useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { trackPromise } from "react-promise-tracker";
import type { GridColDef, GridSortModel } from "@mui/x-data-grid";
import { Stack, Button, Chip, IconButton, Typography } from "@mui/material";
import {
  IconEye,
  IconShoppingCartPlus,
  IconReceipt,
  IconShoppingCartExclamation,
  IconShoppingCart,
  IconCheckbox,
  IconDeviceIpadHorizontalX,
  IconPlus,
} from "@tabler/icons-react";
import axiosClient from "../../lib/api";
import dataConstant from "../../constants/dataConstants";
import urlConstant from "../../constants/urlConstants";
import GridComponent from "../../shared-components/GridComponent";
import StatCard from "../../shared-components/StatCard";
import PageHeader from "../../shared-components/PageHeader";
import {
  selectRolePermissionsList,
  selectUserDetail,
} from "../../redux/slice/UserSlice";
import useSnackState from "../../shared-components/snackbar/SnackState";
import CommonSnackBar from "../../shared-components/snackbar/CommonSnackbar";
import moment from "moment-timezone";
import { formatUSCurrency, getTextColor } from "../../utils/formatters";
import { useEffect, useState } from "react";
import {
  GetOrderDetailByGuid,
  type OrderDashboardCountData,
} from "../../api/Orders/orderService";
import OrderManagementDialog from "./OrderDetail/OrderManagementDialog";
// ---------------- Main Component ----------------
const OrderListing = () => {
  const navigate = useNavigate();
  const [snack, closeSnack, showSnackbar] = useSnackState();
  const roleRightsPermissions = useSelector(selectRolePermissionsList);
  const [orderDashboardCount, setOrderDashboardCount] =
    useState<OrderDashboardCountData | null>(null);
  const [open, setOpen] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [orderGuid, setOrderGuid] = useState<string | undefined>(undefined);
  const userdetails = useSelector(selectUserDetail);
  const location = useLocation();
  const error = location.state?.error;
  useEffect(() => {
    if (error) {
      showSnackbar(error, "error");
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [error]);
  // ---- Handlers ----
  const handleView = (row: any) =>
    navigate(`/orders/view/${row.unqGUID}`, { state: row });
  const handleEdit = (row: any) =>
    navigate(`/re-order/${row.unqGUID}`, { state: row });
  // ---- Columns ----
  let columns: GridColDef[] = [
    {
      field: "orderId",
      headerName: "Order ID",
      flex: 1,
      renderCell: (params) => {
        const colorKey = "primary";

        return (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2">{params.value}</Typography>
            {params.row.isReorder && (
              <Chip
                label="RO"
                size="small"
                color={colorKey}
                className="MuiChip-lightFilled"
              />
            )}
          </Stack>
        );
      },
    },
    { field: "patientName", headerName: "Patient", flex: 1 },
    { field: "provider", headerName: "Provider", flex: 1 },
    { field: "product", headerName: "Product", flex: 1 },
    {
      field: "ivrStatus",
      headerName: "IVR Status",
      flex: 1,
      renderCell: (params) => {
        const colorKey = getTextColor(params.value); // dynamic color key

        return (
          <Chip
            label={params.value}
            color={colorKey}
            size="small"
            className="MuiChip-lightFilled"
            sx={() => ({
              fontWeight: 500,
            })}
          />
        );
      },
    },
    {
      field: "orderStatus",
      headerName: "Order Status",
      flex: 1.3,
      renderCell: (params) => {
        const colorKey = getTextColor(params.value); // dynamic color key

        return (
          <Chip
            label={params.value}
            color={colorKey}
            size="small"
            className="MuiChip-lightFilled"
            sx={() => ({
              fontWeight: 500,
            })}
          />
        );
      },
    },
    { field: "orderDate", headerName: "Order Date", flex: 1 },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1,
      renderCell: (params) => (
        <Stack direction="row">
          {roleRightsPermissions?.viewOrder && (
            <IconButton
              sx={{ py: 0 }}
              color="secondary"
              onClick={() => handleView(params.row)}
            >
              <IconEye stroke={1.5} />
            </IconButton>
          )}
          {roleRightsPermissions?.createOrder &&
            (params.row.ivrStatus === "Verified" ||
              params.row.ivrStatus === "N/A") &&
            !params.row.hasOrderFormPdf && (
              <IconButton
                sx={{ py: 0 }}
                color="secondary"
                onClick={() => {
                  trackPromise(
                    GetOrderDetailByGuid(params.row.unqGUID).then(
                      (res: any) => {
                        if (res?.status === dataConstant.APIStatus.Success) {
                          setOrderData(res.data);
                          setOrderGuid(params.row.unqGUID);
                          setOpen(true);
                        }
                      }
                    )
                  );
                }}
              >
                <IconPlus stroke={1.5} />
              </IconButton>
            )}
          {roleRightsPermissions?.reorder && params.row.canReorder && (
            <IconButton
              sx={{ py: 0 }}
              color="secondary"
              onClick={() => handleEdit(params.row)}
            >
              <img src="/reorder-final.svg" />
              {/* <IconPlaceholder stroke={1.5} /> */}
            </IconButton>
          )}
        </Stack>
      ),
    },
  ];

  if (roleRightsPermissions?.orderPriceVisible) {
    const totalValueColumn: GridColDef = {
      field: "totalVal",
      headerName: "Total Value",
      flex: 1,
      renderCell: (params) => formatUSCurrency(params.value),
    };

    // Find index of "orderDate"
    const index = columns.findIndex((col) => col.field === "orderDate");

    // Insert before that index
    columns.splice(index, 0, totalValueColumn);
  }

  useEffect(() => {
    trackPromise(
      axiosClient
        .get(
          `${urlConstant.Order.GetOrderDashboardCount}?userInviteGuid=${userdetails?.inviteUserGuid}`
        )
        .then((response) => {
          if (String(response?.status) === dataConstant.APIStatus.Success) {
            setOrderDashboardCount(response.data);
          }
        })
    );
  }, []);

  const getOrderGridData = async ({
    page,
    pageSize,
    sortModel,
    searchText,
    filters,
  }: {
    page: number;
    pageSize: number;
    sortModel: GridSortModel;
    searchText: string;
    filters: Record<string, any>;
  }) => {
    const sortColumnName = sortModel?.[0]?.field || "";
    const sortOrder = sortModel?.[0]?.sort || "";
    const payload = {
      pageNumber: page,
      rowsPerPage: pageSize,
      searchText,
      sortColumns: {
        sortColumnName,
        sortOrder,
      },
    };
    try {
      const response = await trackPromise(
        axiosClient.post(
          `${urlConstant.Order.GetOrderList}?userInviteGuid=${userdetails?.inviteUserGuid}`,
          payload
        )
      );
      if (String(response?.status) !== dataConstant.APIStatus.Success) {
        showSnackbar(
          response?.data?.message || "Failed to fetch orders",
          "error"
        );
        return { items: [], totalCount: 0 };
      }
      const items = (response.data?.list || []).map(
        (item: any, index: number) => ({
          ...item,
          orderDate:
            item.orderDate !== null
              ? moment
                  .utc(item.orderDate)
                  .tz(dataConstant.dateFormat.centralAmericaTimeZone)
                  .format(dataConstant.dateFormat.dateFormatWithoutTime)
              : "-",
        })
      );
      return {
        items: items,
        totalCount: response.data?.totalCount || 0,
      };
    } catch (error) {
      showSnackbar("Failed to load grid data", "error");
      return { items: [], totalCount: 0 };
    }
  };

  return (
    <>
      {/* Page Header */}

      <PageHeader
        title="Orders"
        subtitle="Manage orders from the Quick Request workflow"
        showBack={false}
        showMenu={true}
        rightSection={
          roleRightsPermissions?.createOrder && (
            <Button
              variant="contained"
              startIcon={<IconShoppingCartPlus stroke={1.5} color="white" />}
              onClick={() =>
                navigate("/orders/new", { state: { fromNavigation: true } })
              }
            >
              New Order
            </Button>
          )
        }
      />
      <Stack
        direction="row"
        gap={{ xs: 2, md: 4 }}
        flexWrap={{ xs: "wrap", sm: "nowrap" }}
      >
        <StatCard
          title="Pending IVR Review"
          value={orderDashboardCount?.pendingIVRReview || 0}
          icon={
            <IconReceipt
              strokeWidth={1.5}
              size="1em"
              color="var(--warning-main)"
            />
          }
        />

        <StatCard
          title="Pending Order Review"
          value={orderDashboardCount?.pendingOrderReview || 0}
          icon={
            <IconShoppingCartExclamation
              strokeWidth={1.5}
              size="1em"
              color="var(--warning-main)"
            />
          }
        />

        <StatCard
          title="Completed Orders"
          value={orderDashboardCount?.completeOrders || 0}
          icon={
            <IconCheckbox
              strokeWidth={1.5}
              size="1em"
              color="var(--success-main)"
            />
          }
        />

        <StatCard
          title="Rejected Orders"
          value={orderDashboardCount?.rejectedOrders || 0}
          icon={
            <IconDeviceIpadHorizontalX
              strokeWidth={1.5}
              size="1em"
              color="var(--error-main)"
            />
          }
        />

        <StatCard
          title="Total Orders"
          value={orderDashboardCount?.totalOrders || 0}
          icon={
            <IconShoppingCart
              strokeWidth={1.5}
              size="1em"
              color="var(--primary-main)"
            />
          }
        />
      </Stack>
      {/* Summary Cards */}

      {/* Grid */}
      <GridComponent
        columns={columns}
        getGridData={getOrderGridData}
        gridKey="orders"
        searchPlaceholder="Search order id, patient, provider, product"
      />
      {open && (
        <OrderManagementDialog
          open={open}
          onClose={() => setOpen(false)}
          orderDetails={orderData}
          orderGuid={orderGuid}
        />
      )}
      <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
    </>
  );
};

export default OrderListing;
