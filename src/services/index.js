import axios from 'axios';
import {apiBaseUrl} from '@/environments';
import AuthService from '@/modules/auth/AuthService';
import { endpoints } from '@/stores/constants';

const config = {
    baseURL: apiBaseUrl,
    headers: {
        'Content-Type': 'application/json',
    }
}

const client = axios.create(config);

const authInterceptor = (config) => {
    if (!config) return config;
    config.headers = config.headers || {};

    if (AuthService.check() && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${AuthService.token}`;
    }

    const isFormData =
    typeof FormData !== "undefined" && config.data instanceof FormData;

  if (isFormData) {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
  } else if (!config.headers["Content-Type"] && !config.headers["content-type"]) {
    config.headers["Content-Type"] = "application/json";
  }

    return config;
}

client.interceptors.request.use(authInterceptor);

/**
 * One refresh at a time: if several requests get a 401 together they all wait
 * for the same /auth/refresh call, because a refresh token can be used only once.
 * Uses plain axios (not `client`) so this call never goes through the 401 handler below.
 */
let refreshing = null;

function refreshSession() {
  if (!refreshing) {
    refreshing = axios
      .post(`${apiBaseUrl}${endpoints.refresh}`, { refreshToken: AuthService.refreshToken })
      .then(({ data }) => {
        AuthService.updateTokens(data.accessToken, data.refreshToken);
        return data.accessToken;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    // Only a 401 on a request that carried our token means the session expired.
    // A 401 from /auth/login (wrong password) must not log out or reload the page.
    const sentToken = !!original?.headers?.Authorization;

    if (error.response?.status === 401 && sentToken && !original._retried) {
      if (AuthService.refreshToken) {
        try {
          const token = await refreshSession();
          original._retried = true;
          original.headers.Authorization = `Bearer ${token}`;
          return client(original);
        } catch {
          // refresh token expired or revoked: fall through to logout
        }
      }
      AuthService.endSession("Your session has expired. Please log in again.");
    }

    let message = "An unexpected error occurred";

    if (error.response && error.response.data) {
      message = error.response.data.message || message;
      error.response.data.message = message;
    }

    return Promise.reject(error);
  }
);

export default client;
