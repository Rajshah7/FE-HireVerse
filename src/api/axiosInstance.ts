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
  failedRequestsQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token as string);
  });

  failedRequestsQueue = [];
};

// ---- Helper: refresh token (STRICT validation + logs) ----
async function requestNewAccessToken(): Promise<{ accessToken: string; user: any }> {

  const res = await axios.post(
    `${API_URL}/user/refresh-token`,
    {},
    { withCredentials: true }
  );

  // ✅ YOUR BACKEND RETURNS accessToken/user INSIDE RESULT
  const result = res?.data?.RESULT;
  const accessToken = result?.accessToken;
  const user = result?.user;

  // Critical: never allow undefined/null to be stored
  if (!accessToken || !user) {
    throw new Error("Invalid refresh-token response (missing RESULT.accessToken/user)");
  }

  return { accessToken, user };
}

// ---- REQUEST INTERCEPTOR ----
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();

    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ---- RESPONSE INTERCEPTOR ----
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    // Not 401 OR already retried => fail fast
    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    // If refresh already happening, queue this request
    if (isRefreshing) {

      return new Promise<string>((resolve, reject) => {
        failedRequestsQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    // Start refresh flow
    originalRequest._retry = true;
    isRefreshing = true;


    try {
      const { accessToken, user } = await requestNewAccessToken();

      // Update memory token + persisted user
      setAccessToken(accessToken);
      useAuthStore.getState().setUser(user);

      // Retry all queued requests
      processQueue(null, accessToken);

      // Retry the original request
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {

      // Fail queued requests
      processQueue(refreshError, null);

      // Clear local auth state; let route guards redirect to login
      clearAccessToken();
      useAuthStore.getState().clearUser();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

// ---- Export helper for AuthBootstrap ----
export const refreshAccessToken = async () => {
  try {
    const { accessToken, user } = await requestNewAccessToken();

    setAccessToken(accessToken);
    useAuthStore.getState().setUser(user);

    return { user, accessToken };
  } catch (error) {
    clearAccessToken();
    useAuthStore.getState().clearUser();
    throw error;
  }
};

export default api;
