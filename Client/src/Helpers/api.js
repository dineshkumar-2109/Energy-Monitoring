import axios from "axios";

// Shared axios instance. The auth token lives in an HttpOnly cookie set by the API,
// so we never read or store it in JavaScript.
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

let onUnauthorized = null;

// Registered by AuthProvider: called when any request (except auth checks) returns 401.
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? "";
    if (status === 401 && !url.startsWith("/auth/") && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

// Turns an axios error (ASP.NET ProblemDetails, validation errors, network errors) into one readable message.
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (error.code === "ECONNABORTED") return "The server took too long to respond.";
  if (!error.response) return "Cannot reach the server. Check that the API is running.";

  const data = error.response.data;
  if (typeof data === "string" && data.trim()) return data;
  if (data?.errors && typeof data.errors === "object") {
    const first = Object.values(data.errors).flat()[0];
    if (first) return first;
  }
  if (data?.detail) return data.detail;
  if (error.response.status === 403) return "You don't have permission to do that.";
  if (error.response.status === 404) return "Not found.";
  return data?.title || fallback;
}

export default api;
