import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const adminApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

adminApiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error)
);

adminApiClient.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const isAuthRoute = error.config?.url?.includes('/auth/login');
      if (!isAuthRoute) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    }

    if (error.response?.data) {
      const resData: any = error.response.data;
      const apiMessage = resData?.error?.message || resData?.message || resData?.error;
      if (typeof apiMessage === 'string') {
        const normalizedErr: any = new Error(apiMessage);
        normalizedErr.code = resData?.error?.code || resData?.code;
        normalizedErr.details = resData?.error?.details || resData?.details;
        normalizedErr.response = error.response;
        return Promise.reject(normalizedErr);
      }
    }

    return Promise.reject(error);
  }
);
