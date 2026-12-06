import {
  LogLevel,
  type Configuration,
  type BrowserCacheLocation,
} from "@azure/msal-browser";

export const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.VITE_CLIENT_ID, // App (client) ID from Entra External ID
    authority: import.meta.env.VITE_SIGNUP_SIGNIN, // SignInWithEntraID user flow URL
    knownAuthorities: [
      import.meta.env.VITE_AUTHORITY.replace("https://", ""), // e.g. "mscsoftwaredev.ciamlogin.com"
    ],
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: "localStorage" as BrowserCacheLocation,
    storeAuthStateInCookie: true,
  },
  system: {
    loggerOptions: {
      loggerCallback: (
        level: LogLevel,
        message: string,
        containsPii: boolean
      ) => {
        if (containsPii) return;

        switch (level) {
          case LogLevel.Error:
            console.error(message);
            break;
          case LogLevel.Warning:
            console.warn(message);
            break;
        }
      },
      logLevel: LogLevel.Info,
    },
  },
};

export const loginRequest = {
  scopes: [
    "profile",
    import.meta.env.VITE_LOGIN_SCOPE, // Custom API scope
  ],
  prompt: "login", // Always show login page
};

export const tokenRequest = {
  scopes: [import.meta.env.VITE_LOGIN_SCOPE],
  forceRefresh: false,
};

export const silentRequest = {
  scopes: [import.meta.env.VITE_LOGIN_SCOPE],
};
