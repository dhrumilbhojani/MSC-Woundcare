import axiosClient from "../lib/api";
import urlConstant from "../constants/urlConstants";
import axios from "axios";
import dataConstant from "../constants/dataConstants";

export interface ApiResponse<T = any> {
  statusCode: number;
  status: string;
  message: string;
  data: T | null;
  title?: string | null;
  bytes?: {
    result: string;
  } | null;
}

export interface UserGridCountData {
  totalUser: number;
  pendingUser: number;
  acceptedUser: number;
  providerUser: number;
  otherUser: number;
  inactiveUser: number;
}

export interface GetUserParams {
  pageNumber?: number;
  rowsPerPage?: number;
  searchText?: string;
  sortColumnName?: string;
  sortOrder?: string;
}

export interface UserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;

  role: string; // from roleType
  organizationId: string | null;
  facilityIds: string[];

  title?: string;
  physicianNpi?: string;
  shippingAddress?: string;

  IsActive: boolean | null; // from status === "Active"
  inviteUserGuid?: string;
  isInvitationAccepted?: boolean;
}

export interface UserListPayload {
  email: string;
  unqGUID: string;
  roleName: string;
  orgName: string | null;
  fullName?: string;
  phone: string;
  status: string;
  facilityCount: number;
  facilityName: string;
  onBoardingDate: Date | null;
}

export interface AcceptUserInvitationPayload {
  userInvitationId: string;
  loginUserId: string;
}

export interface ResendUserInvitationPayload {
  userInvitaionGUID: string;
}

// ---------------- User Grid ----------------
export const getUserGridData = async ({
  pageNumber,
  rowsPerPage,
  searchText,
  sortColumnName,
  sortOrder,
}: GetUserParams) => {
  const payload = {
    pageNumber: pageNumber,
    rowsPerPage: rowsPerPage,
    searchText,
    sortColumns: {
      sortColumnName,
      sortOrder,
    },
  };

  const response = await axiosClient.post(
    urlConstant.User.GetUserList,
    payload
  );

  if (String(response?.status) !== dataConstant.APIStatus.Success) {
    throw new Error(response?.message || "Unable to fetch user list");
  }

  const list = (response?.data?.list || []).map((item: any, index: number) => ({
    id: item.unqGUID || item.id || index + 1,
    ...item,
  }));
  return {
    items: list,
    totalCount: response?.data?.totalCount || 0,
  };
};

// ---------------- User Grid Count ----------------
export const getUserGridCount = async (): Promise<
  ApiResponse<UserGridCountData>
> => {
  return await axiosClient.get(`${urlConstant.User.GetUserGridCount}`);
};

// ---------------- Master Dropdowns ----------------
export const getUserMasterDropdowns = async () => {
  const response = await axiosClient.get(
    `${urlConstant.User.GetUserMasterDropdowns}`
  );

  if (String(response?.status) !== dataConstant.APIStatus.Success) {
    throw new Error(response?.message || "Failed to load master dropdowns");
  }

  const data = response.data;
  return {
    roles: data?.roles || [],
    organizations: data?.organizations || [],
  };
};

// ---------------- Add / Update User ----------------
export const addUser = async (payload: UserPayload): Promise<ApiResponse> => {
  return await axiosClient.post(urlConstant.User.AddUser, payload);
};

export const updateUser = async (
  payload: UserPayload
): Promise<ApiResponse> => {
  return await axiosClient.post(urlConstant.User.UpdateUser, payload);
};

// ---------------- Get User By ID ----------------
export const getInviteUserById = async (
  userId: string
): Promise<ApiResponse> => {
  return await axiosClient.get(
    `${urlConstant.User.GetInviteUserById}?id=${userId}`
  );
};

// ---------------- Delete User ----------------
export const deleteUser = async (
  userId: string,
  loggedInUserId: string
): Promise<ApiResponse> => {
  return await axiosClient.get(
    `${urlConstant.User.DeleteUser}?id=${userId}&loggedInUser=${loggedInUserId}`
  );
};

// ---------------- Accept User Invitation ----------------
export const acceptInvitation = async (
  inviteId: string
): Promise<ApiResponse> => {
  return await axios.get(
    `${urlConstant.User.AcceptInvitation}?userInvitationId=${inviteId}`
  );
};

// ---------------- Resend User Invitation ----------------
export const resendInvitation = async (
  payload: ResendUserInvitationPayload
): Promise<ApiResponse> => {
  return await axiosClient.post(urlConstant.User.ResendUserInvitation, payload);
};
