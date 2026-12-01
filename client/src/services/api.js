import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 10000,

  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiError(
  error,
  fallback = "Something went wrong. Please try again."
) {
  const response = error.response?.data;

  if (response?.errors?.length) {
    return response.errors
      .map((item) => item.message)
      .join(". ");
  }

  if (response?.message) {
    return response.message;
  }

  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  if (error.code === "ERR_NETWORK") {
    return "Cannot connect to ParcelFlow server. Check that the backend is running.";
  }

  return fallback;
}

export default api;