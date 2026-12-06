import axiosClient from "../../lib/api";
import urlConstant from "../../constants/urlConstants";
import type { ApiResponse } from "../userService";
import type {
  BodyRegion,
  ClinicalField,
  DownloadOrderDocumentsPayload,
  Facility,
  ICD10Code,
  Insurance,
  Product,
  Provider,
  WoundType,
} from "./orderType";
import type {
  GetDocument,
  IVRStatusRequest,
  OrderData,
  UpdateOrderStatusRequest,
  UpdateShippingDetailsRequest,
} from "../../main/Orders/types/orderTypes";

// Get providers using domain

export const getProviders = async (
  whiteLabelId: string,
  roleName?: string
): Promise<ApiResponse<Provider[]>> => {
  return await axiosClient.get(
    `${
      urlConstant.Order.GetProviderList
    }?whitelabelId=${whiteLabelId}&roleName=${roleName || ""}`
  );
};

// Get facilities using provider ID

export const getFacilitiesByProvider = async (
  providerId: string
): Promise<ApiResponse<Facility[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetFacilitiesByProvider}?providerID=${providerId}`
  );
};

// Get wound type using whiteLabel

export const GetWoundTypeByWhiteLabel = async (
  whiteLabelId: string
): Promise<ApiResponse<WoundType[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetWoundType}?whiteLabelId=${whiteLabelId}`
  );
};

// Get body region group using whiteLabel

export const GetBodyRegionByWhiteLabel = async (
  whiteLabelId: string
): Promise<ApiResponse<BodyRegion[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetBodyRegionList}?whiteLabelId=${whiteLabelId}`
  );
};

export const GetClinicalFieldList = async (
  whiteLabelId: string,
  fieldName: string,
  woundTypeId?: string // optional
): Promise<ApiResponse<ClinicalField[]>> => {
  const params = new URLSearchParams({
    whiteLabelId,
    fieldName,
  });

  if (woundTypeId) {
    params.append("woundTypeId", woundTypeId);
  }

  return await axiosClient.get(
    `${urlConstant.Order.GetClinicalFieldList}?${params.toString()}`
  );
};

// Get product list  using providerId
export const GetProductListByProviderId = async (
  providerId: string
): Promise<ApiResponse<Product[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetProductListByProviderId}?providerId=${providerId}`
  );
};

// Get ICD10 primary list  using whiteLabelId and woundTypeId
export const GetICDPrimaryCodeListByWoundType = async (
  whiteLabelId: string,
  woundTypeId: string
): Promise<ApiResponse<ICD10Code[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetICDPrimaryCodeListByWoundType}?whiteLabelId=${whiteLabelId}&woundTypeId=${woundTypeId}`
  );
};

// Get ICD10 secondary list  using whiteLabelId and woundTypeId
export const GetICDSecondaryCodeListByWoundType = async (
  whiteLabelId: string,
  woundTypeId: string
): Promise<ApiResponse<ICD10Code[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetICDSecondaryCodeListByWoundType}?whiteLabelId=${whiteLabelId}&woundTypeId=${woundTypeId}`
  );
};

// Get insurance list using whiteLabelId

export const GetInsuranceList = async (
  whiteLabelId: string
): Promise<ApiResponse<Insurance[]>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetInsuranceListByWhiteLabelId}?whiteLabelId
=${whiteLabelId}`
  );
};

// Get create order
export const CreateOrder = async (payload: FormData): Promise<ApiResponse> => {
  return await axiosClient.post(urlConstant.Order.CreateOrder, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export interface OrderDashboardCountData {
  pendingIVRReview: number;
  pendingOrderReview: number;
  completeOrders: number;
  totalOrders: number;
  rejectedOrders: number;
}

// Get order detail using orderGuid

export const GetOrderDetailByGuid = async (
  orderGuid: string
): Promise<ApiResponse<OrderData>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetOrderDetailByGuid}?orderGuid
=${orderGuid}`
  );
};

// Update IVR Status

export const UpdateIVRStatus = async (
  payload: IVRStatusRequest
): Promise<ApiResponse> => {
  return await axiosClient.post(urlConstant.Order.UpdateIVRStatus, payload, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
};

export const UpdateOrderStatus = async (
  payload: UpdateOrderStatusRequest
): Promise<ApiResponse> => {
  return await axiosClient.post(
    urlConstant.Order.UpdateOrderFormStatus,
    payload,
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );
};

export const UpdateOrderShippingDetails = async (
  payload: UpdateShippingDetailsRequest
): Promise<ApiResponse> => {
  return await axiosClient.post(
    urlConstant.Order.UpdateOrderShippingDetails,
    payload,
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );
};

// ---------------- Get Document From OrderId ----------------
export const downloadOrderDocuments = async (
  payload: DownloadOrderDocumentsPayload
): Promise<Blob> => {
  const response = await axiosClient.post(
    urlConstant.Order.DownloadDocuments,
    payload,
    {
      responseType: "arraybuffer",
    }
  );
  return response.data;
};

//============== View Document==========================
export const viewOrderDocument = async (
  id: string,
  contentType: string
): Promise<ApiResponse<GetDocument>> => {
  return await axiosClient.get(
    `${urlConstant.Order.GetOrderDocument}?id=${id}&contentType=${contentType}`
  );
};

//================ Delete Document ============================
export const deleteOrderDocument = async (
  id: string
): Promise<ApiResponse<string>> => {
  return await axiosClient.get(
    `${urlConstant.Order.DeleteOrderDocument}?id=${id}`
  );
};

//==================== Upload Document ===========================
export const UploadDocuments = async (
  payload: FormData
): Promise<ApiResponse> => {
  return await axiosClient.post(
    urlConstant.Order.UploadOrderDocument,
    payload,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
};
//==================== Create Order Form Document ===========================
export const CreateOrderForm = async (
  payload: FormData
): Promise<ApiResponse> => {
  return await axiosClient.post(urlConstant.Order.CreateOrderForm, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

//================ Check reorder validate or not ============================
export const validateReorderByGuid = async (
  orderId: string
): Promise<ApiResponse> => {
  return await axiosClient.get(
    `${urlConstant.Order.ValidateReorderByGuid}?orderId=${orderId}`
  );
};


//============== Get Order Document sasURL==========================
export const getOrderDocument = async (
  sasUrl: string,
): Promise<ApiResponse<GetDocument>> => {
  return await axiosClient.get(
    `${urlConstant.blob.getBase64Url}?sasurl=${sasUrl}`
  );
};
