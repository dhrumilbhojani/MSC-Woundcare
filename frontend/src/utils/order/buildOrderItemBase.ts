interface BuildOrderItemBaseParams {
  nationalASP: number;
  quantity: number;
  itemTotal: number;
  discountPer: number;
  productId: number;
  sizeUnit?: string;
  sizeDesc?: string;
  area?: number;
  productSizeMappingId?: number;
  orderProductItemGuid?: string;
}

export const buildOrderItemBase = ({
  nationalASP,
  quantity,
  itemTotal,
  discountPer,
  productId,
  sizeUnit = "",
  sizeDesc = "",
  area = 0,
  productSizeMappingId = 0,
  orderProductItemGuid,
}: BuildOrderItemBaseParams) => {
  const price = Number((Number(nationalASP) || 0).toFixed(2));
  const grossAmt = Number((Number(itemTotal) || 0).toFixed(2));
  const discount = Number(discountPer) || 0;

  const discountAmt = Number(((grossAmt * discount) / 100).toFixed(2));
  const netAmt = Number((grossAmt - discountAmt).toFixed(2));

  return {
    grossAmt,
    netAmt,
    price,
    productId: Number(productId) || 0,
    quantity: Number(quantity) || 0,
    sizeUnit,
    sizeDesc,
    area: Number(area) || 0,
    productSizeMappingId: Number(productSizeMappingId) || 0,
    discountAmt,
    discountPer: discount,
    ...(orderProductItemGuid && { orderProductItemGuid }),
    orderId: 0,
  };
};
