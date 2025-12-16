// src/api/axiosInstance.ts
import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { getAccessToken, setAccessToken, clearAccessToken } from "../utils/tokenManager";
import { useAuthStore } from "../context/authStore";

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // required so cookies are included [web:1]
  timeout: 10000,
});

// ---- Refresh queue handling ----
let isRefreshing = false;

type QueueItem = {
  resolve: (token: string) => void;
  reject: (error: any) => void;
};

let failedRequestsQueue: QueueItem[] = [];

const processQueue = (error: any = null, token: string | null = null) => {
  console.log("[API][QUEUE] processQueue", {
    hasError: !!error,
    queuedCount: failedRequestsQueue.length,
    hasToken: !!token,
  });

  failedRequestsQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token as string);
  });

  failedRequestsQueue = [];
};

// ---- Helper: refresh token (STRICT validation + logs) ----
async function requestNewAccessToken(): Promise<{ accessToken: string; user: any }> {
  console.log("[API][REFRESH] request start");

  const res = await axios.post(
    `${API_URL}/user/refresh-token`,
    {},
    { withCredentials: true }
  );

  console.log("[API][REFRESH] response keys:", Object.keys(res?.data || {}));

  // ✅ YOUR BACKEND RETURNS accessToken/user INSIDE RESULT
  const result = res?.data?.RESULT;
  const accessToken = result?.accessToken;
  const user = result?.user;

  console.log("[API][REFRESH] parsed", {
    hasRESULT: !!result,
    accessTokenType: typeof accessToken,
    hasAccessToken: !!accessToken,
    hasUser: !!user,
    STATUS: res?.data?.STATUS,
    MESSAGE: res?.data?.MESSAGE,
    IS_TOKEN_EXPIRE: res?.data?.IS_TOKEN_EXPIRE,
  });

  // Critical: never allow undefined/null to be stored
  if (!accessToken || !user) {
    console.log("[API][REFRESH] invalid response payload:", res?.data);
    throw new Error("Invalid refresh-token response (missing RESULT.accessToken/user)");
  }

  return { accessToken, user };
}

// ---- REQUEST INTERCEPTOR ----
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();

    console.log("[API][REQ]", {
      method: config.method,
      url: config.url,
      withCredentials: config.withCredentials,
      hasTokenInMemory: !!token,
    });

    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    console.log("[API][REQ] interceptor error", error);
    return Promise.reject(error);
  }
);

// ---- RESPONSE INTERCEPTOR ----
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    console.log("[API][ERR]", {
      url: originalRequest?.url,
      status: error.response?.status,
      retry: originalRequest?._retry,
      isRefreshing,
    });

    // Not 401 OR already retried => fail fast
    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    // If refresh already happening, queue this request
    if (isRefreshing) {
      console.log("[API][401] queued request", { url: originalRequest?.url });

      return new Promise<string>((resolve, reject) => {
        failedRequestsQueue.push({ resolve, reject });
      }).then((token) => {
        console.log("[API][401] retry queued request", { url: originalRequest?.url });
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    // Start refresh flow
    originalRequest._retry = true;
    isRefreshing = true;

    console.log("[API][401] starting refresh flow", { url: originalRequest?.url });

    try {
      const { accessToken, user } = await requestNewAccessToken();

      // Update memory token + persisted user
      setAccessToken(accessToken);
      useAuthStore.getState().setUser(user);

      console.log("[API] auth updated", {
        tokenNow: !!getAccessToken(),
        userNow: !!useAuthStore.getState().user,
      });

      // Retry all queued requests
      processQueue(null, accessToken);

      // Retry the original request
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      console.log("[API][401] retry original request", { url: originalRequest?.url });

      return api(originalRequest);
    } catch (refreshError) {
      console.log("[API][REFRESH] failed", refreshError);

      // Fail queued requests
      processQueue(refreshError, null);

      // Clear local auth state; let route guards redirect to login
      clearAccessToken();
      useAuthStore.getState().clearUser();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
      console.log("[API][401] refresh flow finished");
    }
  }
);

// ---- Export helper for AuthBootstrap ----
export const refreshAccessToken = async () => {
  try {
    const { accessToken, user } = await requestNewAccessToken();

    setAccessToken(accessToken);
    useAuthStore.getState().setUser(user);

    console.log("[API][BOOTSTRAP] refreshAccessToken success", {
      hasAccessToken: !!accessToken,
      hasUser: !!user,
    });

    return { user, accessToken };
  } catch (error) {
    console.log("[API][BOOTSTRAP] refreshAccessToken failed", error);
    clearAccessToken();
    useAuthStore.getState().clearUser();
    throw error;
  }
};

export default api;
