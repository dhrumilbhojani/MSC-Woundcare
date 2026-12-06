import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slice/UserSlice";

// ✅ Create the store
const store = configureStore({
  reducer: {
    user: userReducer,
  },
});

export default store;

// ✅ Infer the RootState and AppDispatch types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;