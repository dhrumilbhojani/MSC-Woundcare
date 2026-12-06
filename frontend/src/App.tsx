import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import "./App.css";

// Components
import SideBar from "./shared-components/SideBar";
import Spinner from "./shared-components/Spinner";

// Auth
import { useDispatch, useSelector } from "react-redux";
import {
  selectMenuList,
  selectUser,
  selectUserDetail,
  setMenuList,
  setRolePermissionsList,
} from "./redux/slice/UserSlice";
import { msalApp, signIn, signOut } from "./utils/authProvider";

//Pages
import PageNotFound from "./main/404/pageNotFound";
import axiosClient from "./lib/api";
import urlConstant from "./constants/urlConstants";
import { setUserDetail } from "./redux/slice/UserSlice";
import { trackPromise } from "react-promise-tracker";
import dataConstant from "./constants/dataConstants";
import ComponentMap from "./ComponentMap";
import InvitationPage from "./main/Users/InvitationPage";
import useSnackState from "./shared-components/snackbar/SnackState";
import CommonSnackBar from "./shared-components/snackbar/CommonSnackbar";
import HelpSupport from "./main/HelpSupport/HelpSupport";
import { useIdleTimer } from "./hooks/useIdleTimer";

const PrivateRoute = ({ Component }: any) => {
  return (
    <ProtectedRoute>
      <Component />
    </ProtectedRoute>
  );
};

const ProtectedRoute = ({ children }: any) => (
  <>
    <SideBar />
    <Container
      sx={{
        py: 3,
        gap: { xs: 2, lg: 3, xl: 4 },
        display: "flex",
        flexDirection: "column",
        flex: "1 1 0",
        width: "calc(100% - (min(10vw, 200px)))",
      }}
    >
      {children}
    </Container>
  </>
);

function App() {
  const [snack, closeSnack, showSnackbar] = useSnackState();

  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const menuList = useSelector(selectMenuList);
  const userDetails = useSelector(selectUserDetail);
  const [msalReady, setMsalReady] = useState(false);
  const [isUserValid, setIsUserValid] = useState(false);
  const [isRequiredApiCalled, setIsRequiredApiCalled] = useState(false);
  const hostname = window.location.hostname;
  const parts = hostname.split(".");

  useIdleTimer(() => {
    signOut();
  });

  // Get only subdomain (first part)
  const subdomain = parts[0];

  const isDev = import.meta.env.VITE_APP_ENVIRONMENT === "development";
  const isDefaultHost =
    hostname === "localhost" ||
    hostname.endsWith(".vercel.app") ||
    parts.length <= 2 ||
    subdomain.toLowerCase() === "www";
  const defaultWhiteLabelName =
    import.meta.env.VITE_DEFAULT_WHITE_LABEL_NAME?.trim();
  const whiteLabelName =
    (isDev || isDefaultHost) && defaultWhiteLabelName
      ? defaultWhiteLabelName
      : subdomain;

  useEffect(() => {
    // Wait for MSAL to finish loading cached accounts
    msalApp
      .handleRedirectPromise()
      .then(() => setMsalReady(true))
      .catch(() => setMsalReady(true));
  }, []);

  useEffect(() => {
    const isInvitationRoute =
      window.location.pathname.startsWith("/invitation");
    if (msalReady && user.data.authenticated === false && !isInvitationRoute) {
      signIn();
    } else if (msalReady && user.data.authenticated === true) {
      trackPromise(
        (async () => {
          try {
            //  Get logged-in user
            const userRes = await axiosClient.get(
              `${urlConstant.User.GetLoggedInUserDetails}?domain=${whiteLabelName}`
            );

            if (String(userRes.status) !== dataConstant.APIStatus.Success) {
              showSnackbar(userRes?.message || "", "error");
              setIsRequiredApiCalled(true);
              return;
            }

            dispatch(setUserDetail(userRes.data));

            // Fetch menu + permissions in parallel
            const [menuRes, permissionRes] = await Promise.all([
              axiosClient.get(
                `${urlConstant.User.GetRoleWiseUserMenus}?domain=${whiteLabelName}`
              ),
              axiosClient.get(
                `${urlConstant.User.GetUserOperationPermissions}?domain=${whiteLabelName}`
              ),
            ]);

            const isMenuSuccess =
              String(menuRes.status) === dataConstant.APIStatus.Success;
            const isPermissionSuccess =
              String(permissionRes.status) === dataConstant.APIStatus.Success;

            if (isMenuSuccess && isPermissionSuccess) {
              dispatch(setMenuList(menuRes.data));
              dispatch(setRolePermissionsList(permissionRes.data));
              setIsUserValid(true);
              setIsRequiredApiCalled(true);
            } else {
              if (!isMenuSuccess) {
                showSnackbar(
                  menuRes?.message || "Menu data not found",
                  "error"
                );
              } else if (!isPermissionSuccess) {
                showSnackbar(
                  permissionRes?.message || "Permission data not found",
                  "error"
                );
              }
              setIsRequiredApiCalled(true);
            }
          } catch (error) {
            console.error("Initialization error:", error);
            setIsRequiredApiCalled(true);
          }
        })()
      );
    }
  }, [msalReady, user.data.authenticated]);

  return (
    <>
      <Spinner />
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Stack
          direction="row"
          height={isRequiredApiCalled && !isUserValid ? undefined : "100vh"}
          overflow="auto"
        >
          <Routes>
            {isRequiredApiCalled && isUserValid && (
              <>
                {/* Redirect based on role */}
                {(userDetails.roleName === dataConstant.roles.orderAdmin ||
                  userDetails.roleName === dataConstant.roles.admin) && (
                  <Route path="/" element={<Navigate to="/orders" replace />} />
                )}

                {(userDetails.roleName ===
                  dataConstant.roles.HealthcareProvider ||
                  userDetails.roleName ===
                    dataConstant.roles.OfficeManager) && (
                  <Route path="/" element={<Navigate to="/orders" replace />} />
                )}

                {/* Dynamic Menu Routes */}
                {menuList.map(({ pathName, componentName }: any) => {
                  const Component = ComponentMap[componentName];
                  return Component ? (
                    <Route
                      key={pathName}
                      path={pathName}
                      element={<PrivateRoute Component={Component} />}
                    />
                  ) : null;
                })}
                <Route
                  path={"/help-support"}
                  element={<PrivateRoute Component={HelpSupport} />}
                />
                <Route path="*" element={<PageNotFound />} />
              </>
            )}
            <Route path="/invitation" element={<InvitationPage />} />
          </Routes>
          <CommonSnackBar snackObj={snack} closeSnack={closeSnack} />
        </Stack>
      </LocalizationProvider>
      {isRequiredApiCalled && !isUserValid && (
        <Box
          sx={{
            width: "100%",
            minHeight: "40vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: 2,
          }}
        >
          <Card sx={{ maxWidth: 420, padding: 2, textAlign: "center" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                User Not Found
              </Typography>

              <Typography
                variant="body2"
                sx={{ mb: 3, color: "text.secondary" }}
              >
                Your account is not registered in the system.
                <br />
                Please contact the administrator.
              </Typography>

              <Button
                variant="contained"
                color="error"
                size="large"
                fullWidth
                onClick={signOut}
              >
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </Box>
      )}
    </>
  );
}

export default App;
