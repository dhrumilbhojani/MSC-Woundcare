import axios from "axios";
import { acquireAccessToken } from "../utils/authProvider";
import store from "../redux/Store";

const getToken = async () => {
  let token = "";
  await acquireAccessToken().then((silentResponse: any) => {
    if (silentResponse) {
      token = silentResponse.accessToken;
    }
  });
  return token;
};
const axiosClient = axios.create({
  // baseURL: DataConstant.API_URL,
  timeout: 240000,
  headers: { "Content-Type": "application/json" },
});

axiosClient.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    config.headers.Authorization = `Bearer ${token}`;

    // Read current whitelabel from Redux
    const state = store.getState();
    const whiteLabelGuid = state.user.userDetail.whiteLabelGuid;

    if (whiteLabelGuid) {
      config.headers["X-WhiteLabel"] = whiteLabelGuid;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosClient.interceptors.response.use(
  (response) => {
    if (response.request?.responseType === "arraybuffer") {
      return response;
    }
    return response?.data ? response.data : response;
  },
  (error) => {
    if (error.response?.status === 401) {
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
