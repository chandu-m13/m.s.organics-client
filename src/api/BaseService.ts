// src/api/client.ts
import axios from "axios";
import type {
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

import { API_BASE_URL } from './config';

const BaseService: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // Enable sending cookies
});

// Request interceptor
BaseService.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Cookies are automatically sent with requests due to withCredentials: true
    // No need to manually add Authorization header

    config.headers.set("X-App-Version", "1.0.0");

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value?: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

BaseService.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't retry login, logout, or refresh-token endpoints
      if (originalRequest.url?.includes('/login') ||
        originalRequest.url?.includes('/logout') ||
        originalRequest.url?.includes('/refresh-token')) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue this request while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return BaseService(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        isRefreshing = false;
        // No refresh token available, clear auth and redirect
        const currentPath = window.location.pathname;
        if (currentPath !== '/login') {
          // Only clear user data from localStorage (tokens are in cookies)
          localStorage.removeItem('userId');
          localStorage.removeItem('userName');
          localStorage.removeItem('userEmail');
          localStorage.removeItem('userCode');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      try {
        // Call refresh token endpoint
        const response = await axios.post(`${API_BASE_URL}/user/refresh-token`, {
          refreshToken
        });

        if (response.data.success && response.data.data?.accessToken) {
          const newAccessToken = response.data.data.accessToken;

          // Tokens are now managed as HttpOnly cookies
          // No need to store in localStorage or update headers

          // Process queued requests (cookies automatically sent)
          processQueue(null, newAccessToken);

          // Retry original request
          return BaseService(originalRequest);
        } else {
          // Refresh succeeded but no valid token, logout
          throw new Error('Invalid refresh token response');
        }
      } catch (refreshError) {
        // Refresh failed, clear all auth and redirect
        processQueue(refreshError, null);
        const currentPath = window.location.pathname;
        if (currentPath !== '/login') {
          // Only clear user data (tokens in cookies cleared by server)
          localStorage.removeItem('userId');
          localStorage.removeItem('userName');
          localStorage.removeItem('userEmail');
          localStorage.removeItem('userCode');
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default BaseService;