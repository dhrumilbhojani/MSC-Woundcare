import {
  Grid,
  Typography,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
} from "@mui/material";
import { checkMueLimitExceeded, formatUSCurrency } from "../../../utils/formatters";
import type {
  ProviderInfo,
  roleRightsPermissions,
  UserDetail,
} from "../types/orderTypes";
import { ORDER_MESSAGES } from "../../../constants/orderConstants";

interface CartItem {
  productId: number;
  productName: string;
  qCode: string;
  nationalASP: number;
  manufactureName: string;
  discountRate?: number;
  discountPrice?: number;
  mueLimit?: number | null;
  grossAmount?: number | null;
  itemTotal?: number | null;
  size: {
    id: number;
    label: string;
    area: number;
    price: number;
    width?: number;
    length?: number;
  };
  quantity: number;
}

interface ProductDetailsProps {
  productDetails: CartItem[];
  userDetails: UserDetail;
  roleRightsPermissions: roleRightsPermissions;
  providerInfo?: ProviderInfo;
  orderGuid?: string;
  isAdmin?: any;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({
  productDetails,
  userDetails,
  roleRightsPermissions,
  providerInfo,
  orderGuid,
  isAdmin,
}) => {
  const normalizedProductDetails: CartItem[] = Array.isArray(productDetails)
    ? productDetails.map((item: CartItem) => ({
        ...item,
        productId: Number(item.productId),
        quantity: Number(item.quantity),
        size: {
          ...item.size,
          id: Number(item.size?.id),
          price: Number(item.size?.price),
        },
      }))
    : [];

  const hasProducts = normalizedProductDetails.length > 0; // -------------------------------------------------------------------
  // Empty State — Recommended UX Pattern
  // -------------------------------------------------------------------
  if (!hasProducts) {
    return (
      <Stack flex="1 1 0" gap={2} overflow="auto">
        <Typography variant="h5" color="primary">
          Product Details
        </Typography>

        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{
            p: 3,
            borderRadius: 2,
            border: "1px dashed var(--primary-lightest1)",
            bgcolor: "var(--primary-lightest2)",
          }}
        >
          <Typography variant="h6" color="text.secondary">
            No Products Found
          </Typography>

          <Typography variant="body2" color="text.disabled">
            There are no products available for this order.
          </Typography>
        </Stack>
      </Stack>
    );
  }

  // -------------------------------------------------------------------
  // Extract Base Product
  // -------------------------------------------------------------------
  const firstProduct = normalizedProductDetails[0];
  const discountRate = firstProduct.discountRate ?? 0;

  // -------------------------------------------------------------------
  // Totals
  // -------------------------------------------------------------------
  const totalQuantity = normalizedProductDetails.reduce(
    (sum, p) => sum + (p.quantity ?? 0),
    0
  );

  const totalArea = normalizedProductDetails.reduce(
    (sum, p) => sum + (p.size?.area ?? 0) * p.quantity,
    0
  );
  const { checkMueLimit } =
    checkMueLimitExceeded(normalizedProductDetails);

  const totalGross = normalizedProductDetails.reduce((sum, p) => {
    const gross =
      typeof p.grossAmount === "number"
        ? p.grossAmount
        : (p.size?.price ?? 0) * p.quantity;
    return sum + gross;
  }, 0);

  const totalDiscount = normalizedProductDetails.reduce((sum, p) => {
    const disc =
      typeof p.discountPrice === "number"
        ? p.discountPrice
        : typeof p.grossAmount === "number" && typeof p.itemTotal === "number"
        ? p.grossAmount - p.itemTotal
        : 0;
    return sum + disc;
  }, 0);

  const totalNet = normalizedProductDetails.reduce((sum, p) => {
    const net =
      typeof p.itemTotal === "number"
        ? p.itemTotal
        : typeof p.grossAmount === "number"
        ? p.grossAmount - (p.discountPrice ?? 0)
        : p.size.price * p.quantity - (p.discountPrice ?? 0);

    return sum + net;
  }, 0);

  const safeTotalGross = Number(totalGross.toFixed(2));
  const safeTotalNet = Number(totalNet.toFixed(2));

  // -------------------------------------------------------------------
  // UI — Recommended Clean Structure
  // -------------------------------------------------------------------

  return (
    <Stack flex="1 1 0" overflow="auto">
      <Stack gap={2}>
        <Typography variant="h5" color="primary">
          Product Details
        </Typography>

        <Grid container spacing={2}>
          {/* Product Columns */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="body2" color="secondary.light">
              Product Name
            </Typography>
            <Typography variant="h6" color="secondary">
              {firstProduct.productName}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="body2" color="secondary.light">
              Q-Code
            </Typography>
            <Typography variant="h6" color="secondary">
              {firstProduct.qCode}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="body2" color="secondary.light">
              Manufacturer
            </Typography>
            <Typography variant="h6" color="secondary">
              {firstProduct.manufactureName}
            </Typography>
          </Grid>
          {orderGuid && isAdmin && (
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography variant="body2" color="secondary.light">
                MUE Limit
              </Typography>
              <Typography variant="h6" color="secondary">
                {firstProduct.mueLimit}
              </Typography>
            </Grid>
          )}
          {orderGuid && isAdmin && (
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant="body2" color="secondary.light">
                Sales Representative
              </Typography>
              <Typography variant="h6" color="secondary">
                {providerInfo?.salesRep || "-"}
              </Typography>
            </Grid>
          )}
        </Grid>
        <Grid container spacing={2}>
          {/* Table */}
          <Grid size={{ xs: 12, md: 8, lg: 6 }}>
            <Typography variant="body2" color="secondary.light">
              Size
            </Typography>

            <TableContainer sx={{ mt: 1 }} className="cm-total-table">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <Typography variant="body1">Description</Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="body1">Qty</Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="body1">Total Coverage</Typography>
                    </TableCell>

                    {roleRightsPermissions.subTotalPriceVisible && (
                      <TableCell align="right">
                        <Typography variant="body1">Price</Typography>
                      </TableCell>
                    )}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {normalizedProductDetails.map((p, index) => (
                    <TableRow key={index}>
                      <TableCell>{p.size.label}</TableCell>

                      <TableCell align="right">
                        {formatUSCurrency(p.quantity, false)}
                      </TableCell>

                      <TableCell align="right">
                        {formatUSCurrency(
                          (p.size.area * p.quantity).toFixed(2),
                          false
                        )}{" "}
                        cm²
                      </TableCell>

                      {roleRightsPermissions.subTotalPriceVisible && (
                        <TableCell align="right">
                          {formatUSCurrency(p.size.price * p.quantity)}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}

                  {/* Sub Total / Total Row */}
                  <TableRow>
                    <TableCell>
                      <Typography variant="h6" color="secondary">
                        {roleRightsPermissions.discountPriceVisible
                          ? "Sub Total:"
                          : "Total:"}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="h5" color="primary">
                        {formatUSCurrency(totalQuantity, false)}
                      </Typography>
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="h5" color="primary">
                        {formatUSCurrency(totalArea, false)} cm²
                      </Typography>
                    </TableCell>

                    {roleRightsPermissions.subTotalPriceVisible && (
                      <TableCell align="right">
                        <Typography variant="h5" color="primary">
                          {formatUSCurrency(safeTotalGross)}
                        </Typography>
                      </TableCell>
                    )}
                  </TableRow>

                  {/* Discount Row */}
                  {roleRightsPermissions.discountPriceVisible &&
                    roleRightsPermissions.discountRateVisible && (
                      <TableRow>
                        <TableCell>
                          <Typography variant="h6" color="secondary">
                            Discount:
                          </Typography>
                        </TableCell>

                        <TableCell />

                        <TableCell align="right">
                          <Typography variant="h5" color="primary">
                            {discountRate}%
                          </Typography>
                        </TableCell>

                        <TableCell align="right">
                          <Typography variant="h5" color="primary">
                            {formatUSCurrency(totalDiscount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}

                  {/* Total Net Row */}
                  {roleRightsPermissions.totalPriceVisible && (
                    <TableRow>
                      <TableCell>
                        <Typography variant="h6" color="secondary">
                          Total:
                        </Typography>
                      </TableCell>

                      <TableCell />
                      <TableCell />

                      <TableCell align="right">
                        <Typography variant="h5" color="primary">
                          {formatUSCurrency(safeTotalNet)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            {isAdmin && orderGuid && checkMueLimit && (
              <Alert severity="info" color="warning">
                {ORDER_MESSAGES.productMUILimit}
              </Alert>
            )}
          </Grid>
        </Grid>
      </Stack>
    </Stack>
  );
};

export default ProductDetails;
