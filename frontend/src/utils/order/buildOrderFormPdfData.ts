import { ORDER_MESSAGES, ORDER_SHIPPING_OPTIONS } from "../../constants/orderConstants";
import type { OrderFormPdfData } from "../../main/Orders/types/orderTypes";
import { dateFormatWithoutConversion, displayValue, getNameInitials } from "../formatters";



interface BuildPdfDataParams {
  productItem: any[];
  firstName?: string;
  lastName?: string;
  providerInfo?: any;
  salesRep?: string;
  shippingSpeedValue?: string;
  productName?: string;
  deliveryDate?: string;
  notes?: string;
  facilityName?: string;
}

export const buildOrderFormPdfData = ({
  productItem,
  firstName,
  lastName,
  providerInfo,
  salesRep,
  shippingSpeedValue,
  productName,
  deliveryDate,
  notes = "-",
  facilityName,
}: BuildPdfDataParams): OrderFormPdfData => {
  const initialName = getNameInitials(firstName, lastName);

  const shippingSpeedLabel =
  ORDER_SHIPPING_OPTIONS?.find(
    (opt) => opt.value === shippingSpeedValue
  )?.label || "";

const formattedDeliveryDate = deliveryDate
  ? dateFormatWithoutConversion(deliveryDate)
  : "";
  const shippingSpeedDisplay =
  shippingSpeedLabel === ORDER_MESSAGES.chooseDeliveryDate && formattedDeliveryDate
    ? `${shippingSpeedLabel} - ${formattedDeliveryDate}`
    : shippingSpeedLabel;

  return {
    patientId: displayValue(initialName),
    orderEmail: displayValue(providerInfo?.providerEmail),
    companyFacility: displayValue(facilityName ?? providerInfo?.facilityName),
    saleRep: displayValue(salesRep),
    title: displayValue(providerInfo?.providerTitle),
    address: displayValue(providerInfo?.address),
    shippingSpeed: shippingSpeedDisplay,
    shippingInfo: displayValue(providerInfo?.address),
    contactName: displayValue(providerInfo?.facilityName),
    facilityContactName: displayValue(providerInfo?.facilityContactName),
    facilityContactPhoneNo: displayValue(
      providerInfo?.facilityContactPhoneNo
    ),
    contactPhone: displayValue(providerInfo?.facilityPhoneNo),

    notes: displayValue(notes),
    productName: displayValue(productName),
    deliveryDate: displayValue(
      dateFormatWithoutConversion(deliveryDate ?? "")
    ),

    productItem,
  };
};
