import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./custom.scss";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { Box, CssBaseline, GlobalStyles, ThemeProvider } from "@mui/material";
import getTheme from "./theme-layout/theme.tsx";
import store from "./redux/Store.ts";
import FrontendPreview from "./FrontendPreview";

const FullApp = lazy(() => import("./App.tsx"));
const hasFullAppConfiguration = Boolean(
  import.meta.env.VITE_APP_APIURL &&
  import.meta.env.VITE_ENCRYPTION_KEY &&
  import.meta.env.VITE_CLIENT_ID &&
  import.meta.env.VITE_AUTHORITY &&
  import.meta.env.VITE_SIGNUP_SIGNIN &&
  import.meta.env.VITE_LOGIN_SCOPE &&
  import.meta.env.VITE_REDIRECT_URL &&
  import.meta.env.VITE_POST_LOGOUT_REDIRECT_URL
);

const Root = () => {
  const theme = getTheme("light");
  const paletteVariables = Object.fromEntries(
    Object.entries(theme.palette).flatMap(([group, values]) =>
      typeof values === "object" && values !== null
        ? Object.entries(values)
            .filter(([, value]) => typeof value === "string")
            .map(([key, value]) => ["--" + group + "-" + key, value])
        : []
    )
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={{ html: paletteVariables }} />
      {hasFullAppConfiguration ? (
        <Suspense fallback={<Box sx={{ p: 4 }}>Loading MSC Woundcare…</Box>}>
          <FullApp />
        </Suspense>
      ) : (
        <FrontendPreview />
      )}
    </ThemeProvider>
  );
};

const router = createBrowserRouter([{ path: "/*", element: <Root /> }]);
createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
);
