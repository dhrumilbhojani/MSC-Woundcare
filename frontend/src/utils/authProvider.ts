/* eslint-disable dot-notation */
import {
  PublicClientApplication,
  type AccountInfo,
  type AuthenticationResult,
  type RedirectRequest,
  type SilentRequest,
  type EndSessionRequest,
} from "@azure/msal-browser";
import store from "../redux/Store";
import {
  msalConfig,
  loginRequest,
  tokenRequest,
  silentRequest,
} from "./authConfig";
import { login } from "../redux/slice/UserSlice";
import { openDB } from "idb";

// Create MSAL app instance
export const msalApp = new PublicClientApplication(msalConfig);
await msalApp.initialize();

let accountId: string = "";
let accessToken: string = "";

// ----------------------------------------------------------
// IndexedDB Helper (same structure as CreateOrder)
// ----------------------------------------------------------
const getDB = async () =>
  openDB("OrderDB", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("orders")) {
        db.createObjectStore("orders", {
          keyPath: "id",
          autoIncrement: true,
        });
      }
    },
  });

// ----------------------------------------------------------
//  CLEAR INDEXED DB
// ----------------------------------------------------------
export const clearIndexedDB = async () => {
  try {
    const db = await getDB();
    await db.clear("orders");
  } catch (err) {
    console.error("Failed to clear IndexedDB:", err);
  }
};

msalApp
  .handleRedirectPromise()
  .then(handleResponse)
  .catch((error: any) => {
    console.error(error);

    // Handle forgot password error
    if (error.errorMessage?.indexOf("AADB2C90118") > -1) {
      try {
        // msalApp.loginRedirect(resetPasswordRequest);
      } catch (err) {
        console.error(err);
      }
    }

    // Handle user cancelled login
    if (error.errorMessage?.indexOf("AADB2C90091") > -1) {
      try {
        msalApp.loginRedirect({
          authority: msalConfig.auth.authority,
        } as RedirectRequest);
      } catch (err) {
        console.error(err);
      }
    }
  });

function selectAccount(): void {
  const currentAccounts: AccountInfo[] = msalApp.getAllAccounts();

  //   const latestUser = currentAccounts?.find(
  //     (item) =>
  //       item.idTokenClaims?.["tfp"]?.toLowerCase() ===
  //       import.meta.env.VITE_SIGN_IN_POLICY_NAME?.toLowerCase()
  //   );
  const latestUser = currentAccounts[0];
  accountId = latestUser?.homeAccountId ?? "";

  if (!currentAccounts || currentAccounts.length < 1 || !latestUser) {
    store.dispatch(
      login({
        displayName: "",
        accessToken: "",
        userName: "",
        authenticated: false,
      })
    );
    return;
  }

  store.dispatch(
    login({
      accessToken,
      userName: latestUser.username,
      authenticated: true,
      displayName: latestUser.name,
    })
  );
}

function handleResponse(response: AuthenticationResult | null): void {
  if (response !== null) {
    if (response.accessToken) {
      accessToken = response.accessToken;
    }

    const passwordReset = import.meta.env.VITE_PASSWORD_RESET_POLICY_NAME;

    if (
      (response.idTokenClaims as Record<string, any>)?.["acr"]?.[
        "acr"
      ]?.toLowerCase() === passwordReset?.toLowerCase()
    ) {
      const logoutRequest: EndSessionRequest = {
        account: msalApp.getAccount({ homeAccountId: accountId ?? "" }),
      };

      msalApp.logoutRedirect(logoutRequest);
    } else {
      selectAccount();
    }
  } else {
    selectAccount();
  }
}

let isInteractionInProgress = false;

export const signIn = async (): Promise<void> => {
  if (!isInteractionInProgress) {
    isInteractionInProgress = true;
    try {
      await msalApp.loginRedirect(loginRequest);
    } catch (error) {
      console.error(error);
      isInteractionInProgress = false;
    }
  } else {
    console.log(
      "Interaction is already in progress. Please wait for it to complete."
    );
  }
};

export const signOut = async (): Promise<void> => {
  //  Clear IndexedDB
  await clearIndexedDB();
  store.dispatch(
    login({
      displayName: "",
      accessToken: "",
      userName: "",
      authenticated: false,
    })
  );
  const account = msalApp.getAccount({
    homeAccountId: accountId ?? "",
  });
  await msalApp.logoutRedirect({
    account,
    logoutHint: account?.username,
    authority: msalConfig.auth.authority, // correct usage
    postLogoutRedirectUri: window.location.origin,
  });
  localStorage.clear();
};

export const acquireAccessToken =
  async (): Promise<AuthenticationResult | void> => {
    await msalApp.handleRedirectPromise();
    const account =
      msalApp.getAccount({ homeAccountId: accountId ?? "" }) ?? undefined;
    (silentRequest as SilentRequest).account = account;

    try {
      // Try to silently acquire the token first
      return await msalApp.acquireTokenSilent(silentRequest);
    } catch (error) {
      console.warn(
        "Silent token acquisition failed. Trying interactive method...",
        error
      );

      // Fallback: interactive login
      (tokenRequest as RedirectRequest).account = account;
      await msalApp.acquireTokenRedirect(tokenRequest);
    }
  };
