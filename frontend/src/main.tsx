import { createRoot } from "react-dom/client";
import "./index.css";
import "./custom.scss";
import App from "./App.tsx";
import { BrowserRouter, createBrowserRouter, RouterProvider } from "react-router-dom";
import { Provider } from "react-redux";
import { CssBaseline, GlobalStyles, ThemeProvider } from "@mui/material";
import getTheme from "./theme-layout/theme.tsx";
import store from "./redux/Store.ts";

const Root = () => {
  const theme = getTheme("light");
  const globalStyles = (
    <GlobalStyles
      styles={(theme) => ({
        html: {
          "--common-black": theme.palette.common.black,
          "--common-white": theme.palette.common.white,

          "--background-default": theme.palette.background.default,
          "--background-paper": theme.palette.background.paper,

          "--primary-darker": theme.palette.primary.darker,
          "--primary-dark": theme.palette.primary.dark,
          "--primary-main": theme.palette.primary.main,
          "--primary-light": theme.palette.primary.light,
          "--primary-lighter": theme.palette.primary.lighter,
          "--primary-lightest1": theme.palette.primary.lightest1,
          "--primary-lightest2": theme.palette.primary.lightest2,

          "--secondary-darker": theme.palette.secondary.darker,
          "--secondary-dark": theme.palette.secondary.dark,
          "--secondary-main": theme.palette.secondary.main,
          "--secondary-light": theme.palette.secondary.light,
          "--secondary-lighter": theme.palette.secondary.lighter,
          "--secondary-lightest1": theme.palette.secondary.lightest1,
          "--secondary-lightest2": theme.palette.secondary.lightest2,

          "--default-darker": theme.palette.default.darker,
          "--default-dark": theme.palette.default.dark,
          "--default-main": theme.palette.default.main,
          "--default-light": theme.palette.default.light,
          "--default-lighter": theme.palette.default.lighter,
          "--default-lightest1": theme.palette.default.lightest1,
          "--default-lightest2": theme.palette.default.lightest2,

          "--success-darker": theme.palette.success.darker,
          "--success-dark": theme.palette.success.dark,
          "--success-main": theme.palette.success.main,
          "--success-light": theme.palette.success.light,
          "--success-lighter": theme.palette.success.lighter,

          "--error-darker": theme.palette.error.darker,
          "--error-dark": theme.palette.error.dark,
          "--error-main": theme.palette.error.main,
          "--error-light": theme.palette.error.light,
          "--error-lighter": theme.palette.error.lighter,

          "--warning-darker": theme.palette.warning.darker,
          "--warning-dark": theme.palette.warning.dark,
          "--warning-main": theme.palette.warning.main,
          "--warning-light": theme.palette.warning.light,
          "--warning-lighter": theme.palette.warning.lighter,

          "--info-darker": theme.palette.info.darker,
          "--info-dark": theme.palette.info.dark,
          "--info-main": theme.palette.info.main,
          "--info-light": theme.palette.info.light,
          "--info-lighter": theme.palette.info.lighter,
        },
      })}
    />
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {globalStyles}
      <App />
    </ThemeProvider>
  );
};
const router = createBrowserRouter([
  {
    path: "/*",
    element: <Root />,
  },
]);
createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
);
