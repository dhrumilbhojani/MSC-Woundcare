import {
  Stack,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from "@mui/material";
import { IconCircleFilled } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { trackPromise } from "react-promise-tracker";
import { useParams } from "react-router-dom";
import dataConstant from "../../../constants/dataConstants";
import moment from "moment-timezone";
import axiosClient from "../../../lib/api";
import urlConstant from "../../../constants/urlConstants";
export type OrderHistory = {
  unqGUID: string | null;
  comment: string | null;
  status: string | null;
  createdBy: string | null;
  createdOn: string | null; // or Date if you want Date object
};
const OrderHistory = () => {
  const { orderGuid } = useParams();
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [orderHistoryData, setOrderHistoryData] = useState<OrderHistory[] | null>(null);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderGuid]);

  const fetchOrderDetails = async () => {
    if (!orderGuid) return;

    trackPromise(
      axiosClient.get(`${urlConstant.Order.OrderHistoryDetail}?orderId=${orderGuid}`).then((res: any) => {
        if (res.status === dataConstant.APIStatus.Success) {
          const data = res.data;
          setOrderHistoryData(data);
          setIsApiCalled(true);
        }
      })
    );
  };

  return (
    <Stack overflow="auto" flex="1 1 0">
      <Stack gap={2}>
        {/* Order History Header */}
        <Typography variant="h5" color="primary" flex="1 1 0">
          Order History
        </Typography>

        {/* Order History List */}
        {isApiCalled && orderHistoryData === null && (
          <Typography variant="body1" color="text.secondary">
            No order history available.
          </Typography>
        )}
        {orderHistoryData !== null && orderHistoryData.length > 0 && (
          <List sx={{ py: 0 }}>
            {orderHistoryData?.slice().reverse().map((item, index) => (
              <ListItem
                key={index}
                disablePadding
                sx={{
                  p: 0,
                  py: 0.5,
                  "&:first-child": { pt: 0 },
                  "&:last-child": {
                    pb: 0,
                    "& .MuiDivider-root": {
                      display: "none",
                    },
                  },
                }}
                alignItems="flex-start"
              >
                <ListItemIcon
                  sx={{
                    mt: 0,
                    flexDirection: "column",
                    alignSelf: "stretch",
                    alignItems: "center",
                  }}
                >
                  <IconCircleFilled size={16} color="var(--primary-main)" />
                  <Divider
                    orientation="vertical"
                    sx={{ borderColor: "primary.lighter", flex: "1 1 0" }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={item.comment}
                  secondary={
                    item.createdOn !== null
                      ? `${moment
                        .utc(item.createdOn)
                        .tz(dataConstant.dateFormat.centralAmericaTimeZone)
                        .format(dataConstant.dateFormat.dateFormatWithTime)} CST`
                      : "-"

                  }
                  sx={{ mt: 0, mb: 1 }}
                  slotProps={{
                    primary: {
                      variant: "h6",
                      color: "secondary.main",
                      mb: 0.5,
                    },
                  }}
                />
              </ListItem>
            ))}
          </List>)}
      </Stack>
    </Stack>
  );
};

export default OrderHistory;
