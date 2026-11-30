import axios from 'axios';
import { showFormFeedback } from "./formFeedback";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

const FORM_METHODS = new Set(["post", "put", "patch", "delete"]);

function isFormRequest(config) {
  return FORM_METHODS.has(config?.method?.toLowerCase());
}

function responseMessage(data, fallback) {
  return data && typeof data === "object" && typeof data.message === "string"
    ? data.message
    : fallback;
}

api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn("Could not read the saved session token.", error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    if (isFormRequest(response.config)) {
      const failed = response.data?.status === "error";
      showFormFeedback(
        responseMessage(
          response.data,
          failed ? "No se pudo completar la operación." : "Operación completada exitosamente.",
        ),
        failed ? "error" : "success",
      );
    }
    return response;
  },
  (error) => {
    if (isFormRequest(error.config)) {
      showFormFeedback(
        responseMessage(
          error.response?.data,
          error.message || "No se pudo completar la operación.",
        ),
        "error",
      );
    }
    return Promise.reject(error);
  },
);
