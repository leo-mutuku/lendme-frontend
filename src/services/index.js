import axios from 'axios';
import {apiBaseUrl} from '@/environments';
import AuthService from '@/modules/auth/AuthService';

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

    if (AuthService.check()) {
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

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      AuthService.logout();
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