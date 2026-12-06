import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
interface UserData {
  accessToken: string | undefined | "";
  authenticated: boolean;
  userName: string | undefined;
  displayName: string | undefined | "";
}

interface UserDetail {
  [key: string]: any;
}

interface UserState {
  data: UserData;
  userDetail: UserDetail;
  menuList: any[];
  rolePermissionsList?: any[];
  isLoading: boolean;
  isDrawerOpen: boolean;
}

// Initial state
const initialState: UserState = {
  data: {
    accessToken: "",
    authenticated: false,
    userName: "",
    displayName: "",
  },
  userDetail: {},
  menuList: [],
  rolePermissionsList: [],
  isLoading: false,
  isDrawerOpen: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    login: (
      state,
      action: PayloadAction<{
        accessToken: string;
        authenticated: boolean;
        userName: string;
        displayName: string | undefined;
      }>
    ) => {
      state.data = action.payload;
    },
    setUserDetail: (state, action: PayloadAction<UserDetail>) => {
      state.userDetail = action.payload;
    },
    setMenuList: (state, action: PayloadAction<any[]>) => {
      state.menuList = action.payload;
    },
    setRolePermissionsList: (state, action: PayloadAction<any[]>) => {
      state.rolePermissionsList = action.payload;
    },
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setIsDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.isDrawerOpen = action.payload;
    },
  },
});

export const {
  login,
  setUserDetail,
  setMenuList,
  setRolePermissionsList,
  setIsLoading,
  setIsDrawerOpen,
} = userSlice.actions;

// Selectors
export const selectUser = (state: any) => state.user;
export const selectUserDetail = (state: any) => state.user.userDetail;
export const selectMenuList = (state: any) => state.user.menuList;
export const selectRolePermissionsList = (state: any) =>
  state.user.rolePermissionsList;
export const selectIsLoading = (state: any) => state.user.isLoading;
export const selectIsDrawerOpen = (state: any) => state.user.isDrawerOpen;

export default userSlice.reducer;
