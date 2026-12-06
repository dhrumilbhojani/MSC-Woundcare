import {
  Box,
  Grid,
  Typography,
  Button,
  Paper,
  Stack,
  Divider,
  IconButton,
  TextField,
  MenuItem,
  Alert,
  Chip,
  Card,
} from "@mui/material";
import { forwardRef, useImperativeHandle, useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import {
  IconBuilding,
  IconInfoCircle,
  IconMinus,
  IconPlus,
  IconShoppingCartQuestion,
  IconTag,
  IconTrash,
  IconLayoutGrid,
} from "@tabler/icons-react";
import type { Product, ProductSize } from "../../../api/Orders/orderType";
import type { roleRightsPermissions, UserDetail } from "../types/orderTypes";
import { formatUSCurrency } from "../../../utils/formatters";

/* -------------------------------------------
   Cart Types
--------------------------------------------*/
interface CartItem {
  productId: number;
  productName: string;
  qCode: string;
  nationalASP: number; // float
  manufactureName: string;
  discountRate: number; // float
  discountPrice: number; // float
  mueLimit: number;

  size: {
    id: number;
    label: string;
    area: number; // float
    price: number; // unit price (float)
    length?: number;
    width?: number;
    sizeUnit?: string;
  };

  quantity: number;
  itemTotal: number; // float
}

/* -------------------------------------------
   Expose methods to parent via ref
--------------------------------------------*/
export interface ProductStepRef {
  getDynamicFields: () => string[];
  hasCartItems: () => boolean;
  isOverMUE: () => boolean;
}

interface ProductStepProps {
  user: UserDetail;
  products: Product[];
  roleRightsPermissions: roleRightsPermissions;
}

/* -------------------------------------------
   Area Calculation (Float Safe)
--------------------------------------------*/
const calculateAreaOnly = (size: ProductSize) => {
  let area = 0;
  const unit = size.sizeUnit?.toLowerCase();

  switch (unit) {
    case "cm":
      if (size.length && size.width) {
        area = size.length * size.width;
      }
      break;

    case "mm disc":
      if (size.mmValue) {
        const diameterCm = size.mmValue / 10;
        const radiusCm = diameterCm / 2;
        area = Math.PI * radiusCm * radiusCm;
      }
      break;

    case "cc":
      if (size.discSize) {
        area = size.discSize * 10;
      }
      break;
  }

  return Number(area.toFixed(2)); // ⬅ Forced float
};

/* -------------------------------------------
   Component
--------------------------------------------*/
const ProductStep = forwardRef<ProductStepRef, ProductStepProps>(
  ({ products, roleRightsPermissions }, ref) => {
    const { trigger, control, watch, setValue, resetField } = useFormContext();
    const cartRaw = watch("cart");
    const cart: CartItem[] = Array.isArray(cartRaw)
      ? cartRaw.map((item: any) => ({
          ...item,
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          size: {
            ...item.size,
            id: Number(item.size?.id),
          },
        }))
      : [];

    const selectedProductId = cart.length > 0 ? cart[0].productId : null;

    /* -------------------------------------------
       Expose ref methods
    --------------------------------------------*/
    useImperativeHandle(ref, () => ({
      getDynamicFields: () =>
        products.flatMap((p) => [`size_${p.id}`, `qty_${p.id}`]),
      hasCartItems: () => cart.length > 0,
      isOverMUE: () => {
        if (!selectedProduct) return false;

        const mueLimit = Number(selectedProduct.mueLimit ?? 0);
        const coverage = totalCoverage;

        return coverage >= mueLimit; // ⬅ TRUE = show popup
      },
    }));

    const resetAllProductValidations = () => {
      products.forEach((p) => {
        resetField(`size_${p.id}`, { defaultValue: "" });
        resetField(`qty_${p.id}`, { defaultValue: 1 });
      });
    };

    /* -------------------------------------------
     Add Item to Cart (Float Safe)
    --------------------------------------------*/
    const handleAddToCart = (product: Product, sizeId: number, qty: number) => {
      const selectedSize = product.productSize.find((s) => s.id === sizeId);
      if (!selectedSize) return;

      if (selectedProductId && selectedProductId !== product.id) return;

      // ---- Always ensure cart is an array
      const validProduct = Array.isArray(cart) ? cart : [];

      // ---- Calculate area
      const area = calculateAreaOnly(selectedSize);

      // ---- Unit price
      const unitPrice = Number((area * product.nationalASP).toFixed(2));
      const existingIndex = validProduct.findIndex(
        (item) => item.productId === product.id && item.size.id === sizeId
      );

      const newCart = [...validProduct];

      if (existingIndex > -1) {
        newCart[existingIndex].quantity += Number(qty);

        newCart[existingIndex].itemTotal = Number(
          (
            newCart[existingIndex].quantity * newCart[existingIndex].size.price
          ).toFixed(2)
        );
      } else {
        newCart.push({
          productId: product.id,
          productName: product.name,
          qCode: product.qCode,
          nationalASP: Number(product.nationalASP),
          manufactureName: product.manufactureName,
          discountRate: Number(product.discountRate),
          discountPrice: Number(product.discountPrice),
          mueLimit: Number(product?.mueLimit),

          size: {
            id: selectedSize.id,
            label:
              selectedSize.length && selectedSize.width
                ? `${selectedSize.length} × ${selectedSize.width} ${selectedSize.sizeUnit}`
                : `${
                    selectedSize.length ||
                    selectedSize.mmValue ||
                    selectedSize.discSize
                  } ${selectedSize.sizeUnit}`,
            area: Number(area.toFixed(2)),
            price: Number(unitPrice.toFixed(2)),
            width: selectedSize.width,
            length: selectedSize.length,
            sizeUnit: selectedSize.sizeUnit,
          },

          quantity: qty,
          itemTotal: Number((unitPrice * qty).toFixed(2)),
        });
      }

      setValue("cart", newCart, { shouldDirty: true });

      resetAllProductValidations();
    };
    /* -------------------------------------------
     Update Cart Quantity (Float Safe)
    --------------------------------------------*/
    const updateQuantity = (index: number, qty: number) => {
      if (qty < 1) return;
      const updated = cart.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity: qty,
              itemTotal: Number((qty * (item.size?.price ?? 0)).toFixed(2)),
            }
          : item
      );

      setValue("cart", updated, { shouldDirty: true, shouldValidate: true });
    };
    /* -------------------------------------------
     Remove Cart Item
    --------------------------------------------*/
    const removeItem = (index: number) => {
      const updated = cart.filter((_, i) => i !== index);
      setValue("cart", updated);
    };

    // Ensure cart is always an array
    const validProduct = Array.isArray(cart) ? cart : [];

    const activeCartItems = useMemo(
      () =>
        selectedProductId
          ? validProduct.filter((c) => c?.productId === selectedProductId)
          : [],
      [validProduct, selectedProductId]
    );

    // --- Safe Area Total
    const totalCoverage = useMemo(() => {
      const total = activeCartItems.reduce((sum, item) => {
        const area = Number(item?.size?.area) || 0;
        const qty = Number(item?.quantity) || 0;
        return sum + area * qty;
      }, 0);

      return Number(total.toFixed(2));
    }, [activeCartItems]);

    // --- Safe Price Total
    const totalPrice = useMemo(() => {
      const total = activeCartItems.reduce((sum, item) => {
        const itemTotal = Number(item?.itemTotal) || 0;
        return sum + itemTotal;
      }, 0);

      return Number(total.toFixed(2));
    }, [activeCartItems]);

    // --- Find selected product safely
    const selectedProduct = useMemo(
      () => products.find((p) => p.id === selectedProductId) ?? null,
      [products, selectedProductId]
    );
    // ------------------------------------------------------------------
    // NO PRODUCTS FOUND
    // ------------------------------------------------------------------
    if (products.length === 0) {
      return (
        <>
          <Typography variant="h5" fontWeight={600} mb={2} mx={2}>
            Select Products
          </Typography>
          <Grid container spacing={2} height="100%">
            <Grid
              size={{ xs: 12, sm: 7, md: 8, lg: 9 }}
              display="flex"
              flexDirection="column"
            >
              <Alert
                icon={<IconInfoCircle size={32} stroke={1} />}
                severity="info"
                className="MuiAlert-colorPrimary"
                sx={{
                  mx: 2,
                  mb: 2,
                }}
              >
                Select one product type. You can then add multiple sizes and
                quantities for that product.
              </Alert>
              <Card
                sx={{
                  p: 2,
                  mx: 2,
                  borderRadius: 2,
                  boxShadow: "4px 0px 20px rgba(232, 237, 251, 0.4)",
                  flex: "1 1 0",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    borderRadius: "50%",
                    bgcolor: "primary.lightest2",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    aspectRatio: 1,
                    padding: 3,
                    maxWidth: 124,
                    mx: "auto",
                    fontSize: 76,
                  }}
                >
                  <IconLayoutGrid
                    size="1em"
                    stroke={1.5}
                    color="var(--primary-light)"
                  />
                </Box>
                <Typography
                  variant="h5"
                  color="secondary"
                  mt={1}
                  textAlign="center"
                >
                  No products available right now.
                </Typography>
                <Typography
                  variant="body2"
                  color="secondary.light"
                  textAlign="center"
                >
                  Please check back later or{" "}
                  <Typography variant="h6" color="primary" component="a">
                    contact the admin
                  </Typography>{" "}
                  for assistance.
                </Typography>
              </Card>
            </Grid>
            <Grid
              size={{ xs: 12, sm: 5, md: 4, lg: 3 }}
              sx={{ position: "sticky", top: 0 }}
            >
              <Card
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: "primary.lightest2",
                  border: "1px solid",
                  borderColor: "primary.lightest2",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <Typography variant="h6" mb={1}>
                  Product Details
                </Typography>
                <Typography variant="body1" mb={1}>
                  You have 0 item in your cart
                </Typography>
                <Paper
                  sx={{
                    padding: 2,
                    borderRadius: 2,
                    overflow: "auto",
                    flex: "1 1 0",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    sx={{
                      borderRadius: "50%",
                      bgcolor: "primary.lightest2",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      aspectRatio: 1,
                      padding: 3,
                      maxWidth: 124,
                      mx: "auto",
                      fontSize: 76,
                    }}
                  >
                    <IconShoppingCartQuestion
                      size="1em"
                      stroke={1.5}
                      color="var(--primary-light)"
                    />
                  </Box>
                  <Typography
                    variant="h5"
                    color="secondary"
                    mt={1}
                    textAlign="center"
                  >
                    Your cart is empty.
                  </Typography>
                  <Typography
                    variant="body2"
                    color="secondary.light"
                    textAlign="center"
                  >
                    Add items to cart to start your purchase.
                  </Typography>
                </Paper>
              </Card>
            </Grid>
          </Grid>
        </>
      );
    }

    // ------------------------------------------------------------------
    // MAIN LAYOUT (UI unchanged)
    // ------------------------------------------------------------------
    return (
      <>
        <Typography variant="h5" color="secondary" mb={2} mx={2}>
          Select Products
        </Typography>
        <Box flex="1 1 0" overflow="auto">
          <Grid
            container
            spacing={2}
            height="100%"
            sx={{
              "@media (max-height: 719px) and (min-width: 768px)": {
                alignItems: "flex-start",
                overflow: "auto",
              },
            }}
          >
            {/* LEFT - Product List */}
            <Grid
              size={{ xs: 12, sm: 7, md: 8, lg: 9 }}
              display="flex"
              flexDirection="column"
            >
              <Alert
                icon={<IconInfoCircle size={32} stroke={1} />}
                severity="info"
                className="MuiAlert-colorPrimary"
                sx={{
                  mx: 2,
                  mb: 2,
                }}
              >
                Select one product. Then you can add multiple sizes and
                quantities.
              </Alert>
              <Typography variant="h6" px={2}>
                Available Products
              </Typography>
              <Box
                flex="1 1 0"
                p={2}
                sx={{
                  "@media (min-height: 720px) and (min-width: 768px)": {
                    overflow: "auto",
                  },
                }}
              >
                {products.map((product) => {
                  const isLocked =
                    selectedProductId && selectedProductId !== product.id;
                  const isSelected = selectedProductId === product.id;

                  return (
                    <Card
                      key={product.id}
                      elevation={isSelected ? 4 : 1}
                      sx={{
                        p: 2,
                        mb: 2,
                        borderRadius: 2,
                        opacity: isLocked ? 0.4 : 1,
                        pointerEvents: isLocked ? "none" : "auto",
                        boxShadow: isSelected
                          ? "4px 0px 20px rgba(232, 237, 251, 0.4)"
                          : "4px 0px 20px rgba(204, 204, 204, 0.25)",
                      }}
                    >
                      <Stack direction="row" alignItems="center" gap={1} mb={1}>
                        <Typography variant="h5" color="default">
                          {product.name}
                        </Typography>
                        {isSelected && (
                          <Chip
                            label="Currently Selected"
                            size="small"
                            color="primary"
                            className="MuiChip-lightFilled"
                          />
                        )}
                      </Stack>
                      <Stack direction="row" alignItems="center" gap={1} mb={1}>
                        <Typography
                          variant="caption"
                          fontWeight={500}
                          color="default.light"
                          display="flex"
                          alignItems="center"
                          gap={0.5}
                        >
                          <IconTag
                            size={16}
                            stroke={1.5}
                            color="currentcolor"
                          />{" "}
                          {product.qCode}
                        </Typography>
                        <Typography
                          variant="caption"
                          fontWeight={500}
                          color="default.light"
                          display="flex"
                          alignItems="center"
                          gap={0.5}
                        >
                          <IconBuilding
                            size={16}
                            stroke={1.5}
                            color="currentcolor"
                          />{" "}
                          {product.manufactureName}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="secondary" mb={2}>
                        {product.productDescription}
                      </Typography>

                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Controller
                            name={`size_${product.id}`}
                            control={control}
                            defaultValue=""
                            rules={{
                              required: "Size is required",
                            }}
                            render={({ field, fieldState }) => (
                              <TextField
                                {...field}
                                select
                                label="Size"
                                fullWidth
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                                slotProps={{
                                  select: {
                                    displayEmpty: true,
                                  },
                                  inputLabel: {
                                    required: true,
                                  },
                                }}
                              >
                                <MenuItem value="">Select Size</MenuItem>

                                {product.productSize.map((s) => (
                                  <MenuItem key={s.id} value={s.id}>
                                    {s.length != null
                                      ? `${s.length} × ${s.width} ${s.sizeUnit}`
                                      : s.mmValue != null
                                      ? `${s.mmValue} ${s.sizeUnit}`
                                      : `${s.discSize} ${s.sizeUnit}`}
                                  </MenuItem>
                                ))}
                              </TextField>
                            )}
                          />
                        </Grid>

                        {/* ----------------------- QUANTITY FIELD ----------------------- */}
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Controller
                            name={`qty_${product.id}`}
                            control={control}
                            defaultValue={1}
                            rules={{
                              required: "Quantity is required",
                              min: {
                                value: 1,
                                message: "Minimum quantity is 1",
                              },
                              max: {
                                value: 9999,
                                message: "Maximum quantity is 9999",
                              },
                              pattern: {
                                value: /^[0-9]+$/,
                                message: "Only whole numbers allowed",
                              },
                            }}
                            render={({ field, fieldState }) => (
                              <TextField
                                {...field}
                                type="number"
                                label="Quantity"
                                fullWidth
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                                slotProps={{
                                  input: {
                                    inputProps: {
                                      min: 1,
                                      max: 9999,
                                      step: 1,
                                      onKeyDown: (e) => {
                                        if (
                                          e.key === "." ||
                                          e.key === "e" ||
                                          e.key === "+" ||
                                          e.key === "-"
                                        ) {
                                          e.preventDefault();
                                        }
                                      },
                                    },
                                  },
                                  inputLabel: {
                                    required: true,
                                  },
                                }}
                              />
                            )}
                          />
                        </Grid>
                      </Grid>

                      <Button
                        variant="contained"
                        fullWidth
                        sx={{ mt: 2 }}
                        onClick={async () => {
                          const sizeField = `size_${product.id}`;
                          const qtyField = `qty_${product.id}`;
                          const valid = await trigger([sizeField, qtyField]);
                          if (!valid) return; // stop here if validation fails
                          handleAddToCart(
                            product,
                            Number(watch(sizeField)),
                            Number(watch(qtyField))
                          );
                        }}
                      >
                        {isSelected ? "Add Another Size" : "Add to Cart"}
                      </Button>
                    </Card>
                  );
                })}
              </Box>
            </Grid>

            {/* RIGHT - CART */}
            <Grid
              size={{ xs: 12, sm: 5, md: 4, lg: 3 }}
              position="sticky"
              top={0}
            >
              <Card
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: "primary.lightest2",
                  border: "1px solid",
                  borderColor: "primary.lightest2",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <Typography variant="h6" mb={1}>
                  Product Details
                </Typography>
                <Typography variant="body1" mb={1}>
                  You have {activeCartItems.length} item
                  {activeCartItems.length !== 1 ? "s" : ""} in your cart
                </Typography>
                <Paper
                  sx={{
                    padding: 2,
                    borderRadius: 2,
                    flex: "1 1 0",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: activeCartItems.length === 0 ? "center" : "",
                    justifyContent:
                      activeCartItems.length === 0 ? "center" : "",
                    "@media (min-height: 720px) and (min-width: 768px)": {
                      overflow: "auto",
                    },
                  }}
                >
                  {activeCartItems.length === 0 ? (
                    <Box textAlign="center">
                      <Box
                        sx={{
                          borderRadius: "50%",
                          bgcolor: "primary.lightest2",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          aspectRatio: 1,
                          padding: 3,
                          maxWidth: 124,
                          mx: "auto",
                          fontSize: 76,
                        }}
                      >
                        <IconShoppingCartQuestion
                          size="1em"
                          stroke={1.5}
                          color="var(--primary-light)"
                        />
                      </Box>
                      <Typography
                        variant="h5"
                        color="secondary"
                        mt={1}
                        textAlign="center"
                      >
                        Your cart is empty.
                      </Typography>
                      <Typography
                        variant="body2"
                        color="secondary.light"
                        textAlign="center"
                      >
                        Add items to cart to start your purchase.
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <Typography variant="h5" color="default">
                        {selectedProduct?.name}
                      </Typography>
                      <Stack
                        direction="row"
                        alignItems="center"
                        flexWrap="wrap"
                        gap={1}
                        my={1}
                      >
                        <Typography
                          variant="caption"
                          fontWeight={500}
                          color="default.light"
                          display="flex"
                          alignItems="center"
                          gap={0.5}
                        >
                          <IconTag
                            size={16}
                            stroke={1.5}
                            color="currentcolor"
                          />
                          {selectedProduct?.qCode}
                        </Typography>
                        <Typography
                          variant="caption"
                          fontWeight={500}
                          color="default.light"
                          display="flex"
                          alignItems="center"
                          gap={0.5}
                        >
                          <IconBuilding
                            size={16}
                            stroke={1.5}
                            color="currentcolor"
                          />
                          {selectedProduct?.manufactureName}
                        </Typography>
                      </Stack>
                      <Divider sx={{ my: 2, color: "default.lightest1" }} />

                      <Stack
                        flex="1 1 0"
                        pb={1}
                        sx={{
                          "@media (min-height: 720px) and (min-width: 768px)": {
                            overflow: "auto",
                          },
                        }}
                      >
                        {activeCartItems.map((item, i) => (
                          <Stack key={i}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                            >
                              <Typography variant="h5" color="primary">
                                {item.size.label}
                              </Typography>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => removeItem(i)}
                              >
                                <IconTrash stroke={1.5} size={20} />
                              </IconButton>
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                              my={1}
                            >
                              <Button
                                variant="contained"
                                onClick={() =>
                                  updateQuantity(i, Number(item.quantity) - 1)
                                }
                                sx={{
                                  minWidth: "unset",
                                  padding: 0.75,
                                  borderRadius: "50%",
                                  bgcolor: "primary.lightest1",
                                  borderColor: "primary.lightest1",
                                }}
                              >
                                <IconMinus
                                  size={16}
                                  color="var(--primary-main)"
                                />
                              </Button>
                              <Typography variant="h6">
                                {item.quantity}
                              </Typography>

                              <Button
                                variant="contained"
                                onClick={() =>
                                  updateQuantity(i, Number(item.quantity) + 1)
                                }
                                sx={{
                                  minWidth: "unset",
                                  padding: 0.75,
                                  borderRadius: "50%",
                                  bgcolor: "primary.lightest1",
                                  borderColor: "primary.lightest1",
                                }}
                              >
                                <IconPlus
                                  size={16}
                                  color="var(--primary-main)"
                                />
                              </Button>
                            </Stack>
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                            >
                              {roleRightsPermissions?.subTotalPriceVisible && (
                                <>
                                  <Typography variant="caption">
                                    {formatUSCurrency(item.size.area, false)}{" "}
                                    cm² ×
                                    {formatUSCurrency(
                                      Number(selectedProduct?.nationalASP)
                                    )}{" "}
                                    × {formatUSCurrency(item.quantity, false)}{" "}
                                  </Typography>
                                  <Typography
                                    variant="subtitle2"
                                    color="primary"
                                    fontWeight={600}
                                  >
                                    {formatUSCurrency(
                                      (item.size.price * item.quantity).toFixed(
                                        2
                                      )
                                    )}
                                  </Typography>
                                </>
                              )}
                            </Stack>
                            {i !== activeCartItems.length - 1 && (
                              <Divider
                                sx={{ my: 2, color: "default.lightest1" }}
                              />
                            )}
                          </Stack>
                        ))}
                      </Stack>

                      <Divider sx={{ mb: 2, color: "default.lightest1" }} />
                      <Typography
                        variant="subtitle2"
                        component="div"
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        Total Coverage:
                        <Typography variant="h6" component="span">
                          {formatUSCurrency(totalCoverage.toFixed(2), false)}{" "}
                          cm²
                        </Typography>
                      </Typography>
                      {roleRightsPermissions?.subTotalPriceVisible && (
                        <Typography
                          variant="subtitle2"
                          component="div"
                          display="flex"
                          alignItems="center"
                          justifyContent="space-between"
                        >
                          Total Price:
                          <Typography
                            variant="h5"
                            color="primary"
                            fontWeight={700}
                          >
                            {formatUSCurrency(totalPrice.toFixed(2))}
                          </Typography>
                        </Typography>
                      )}
                    </>
                  )}
                </Paper>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </>
    );
  }
);
export default ProductStep;
