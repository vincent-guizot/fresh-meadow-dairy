import axios from "axios";
import { API_BASE_URL } from "../constants";

export class ApiError extends Error {
  constructor({ message, status = 500, code = "INTERNAL_SERVER_ERROR", details, requestId }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export function isEnvelope(payload) {
  return (
    Boolean(payload) &&
    typeof payload === "object" &&
    "success" in payload &&
    "data" in payload &&
    "requestId" in payload
  );
}

export function unwrapItem(payload) {
  if (isEnvelope(payload)) {
    return payload.data;
  }
  return payload;
}

export function unwrapList(payload) {
  const unwrapped = unwrapItem(payload);
  return Array.isArray(unwrapped) ? unwrapped : [];
}

export function unwrapPage(payload) {
  return {
    items: unwrapList(payload),
    pagination: isEnvelope(payload) ? payload.meta?.pagination ?? null : null,
  };
}

const getStoredToken = (key) => {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};

const setStoredToken = (key, value) => {
  try {
    if (typeof localStorage !== "undefined") {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = getStoredToken("refresh_token");
  if (!refreshToken) return null;
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
    const data = unwrapItem(res.data);
    const nextAccess = data?.tokens?.accessToken || data?.accessToken || data?.access_token;
    const nextRefresh = data?.tokens?.refreshToken || data?.refreshToken;
    if (nextAccess) {
      setStoredToken("access_token", nextAccess);
      if (nextRefresh) setStoredToken("refresh_token", nextRefresh);
      return nextAccess;
    }
  } catch {
    setStoredToken("access_token", null);
    setStoredToken("refresh_token", null);
  }
  return null;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;
    if (
      error.response?.status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !originalConfig.url?.includes("/login") &&
      !originalConfig.url?.includes("/refresh") &&
      getStoredToken("refresh_token")
    ) {
      originalConfig._retry = true;
      refreshPromise = refreshPromise || refreshAccessToken();
      const nextToken = await refreshPromise.finally(() => {
        refreshPromise = null;
      });
      if (nextToken) {
        originalConfig.headers.Authorization = `Bearer ${nextToken}`;
        return apiClient(originalConfig);
      }
    }

    const body = error.response?.data;
    const apiErr = new ApiError({
      message: body?.message || body?.msg || error.message || "Request failed",
      status: error.response?.status || 0,
      code: body?.error?.code || "HTTP_ERROR",
      details: body?.error?.details,
      requestId: body?.requestId,
    });
    apiErr.response = error.response;
    return Promise.reject(apiErr);
  },
);

// Authentication
export const loginApi = async (credentials) => {
  const response = await apiClient.post("/auth/login", credentials);
  const data = unwrapItem(response.data);
  if (data?.tokens?.refreshToken) {
    setStoredToken("refresh_token", data.tokens.refreshToken);
  }
  return data;
};

export const registerApi = async (userData) => {
  const response = await apiClient.post("/auth/register", userData);
  return unwrapItem(response.data);
};

export const logoutApi = async () => {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    setStoredToken("access_token", null);
    setStoredToken("refresh_token", null);
  }
};

export const getMeApi = async () => {
  const response = await apiClient.get("/auth/me");
  return unwrapItem(response.data);
};

// Observability (Admin)
export const getMonitoringApi = async () => {
  const response = await apiClient.get("/monitoring");
  return unwrapItem(response.data);
};

export const getActivitiesApi = async (params) => {
  const response = await apiClient.get("/activities", { params });
  return unwrapPage(response.data);
};

// Users / Staff / Customers
export const getUsersApi = async (params) => {
  const response = await apiClient.get("/users", { params });
  return unwrapList(response.data);
};

export const getCustomersApi = async (params) => {
  const response = await apiClient.get("/customers", { params });
  return unwrapList(response.data);
};

export const createCustomerApi = async (data) => {
  const response = await apiClient.post("/users", { ...data, role: "customer" });
  return unwrapItem(response.data);
};

export const updateCustomerApi = async (id, data) => {
  const response = await apiClient.put(`/users/${id}`, data);
  return unwrapItem(response.data);
};

export const deleteCustomerApi = async (id) => {
  const response = await apiClient.delete(`/users/${id}`);
  return unwrapItem(response.data);
};

export const getStaffApi = async (params) => {
  const response = await apiClient.get("/staff", { params });
  return unwrapList(response.data);
};

export const createStaffApi = async (data) => {
  const response = await apiClient.post("/users", { ...data, role: data.role || "staff" });
  return unwrapItem(response.data);
};

export const updateStaffApi = async (id, data) => {
  const response = await apiClient.put(`/users/${id}`, data);
  return unwrapItem(response.data);
};

export const deleteStaffApi = async (id) => {
  const response = await apiClient.delete(`/users/${id}`);
  return unwrapItem(response.data);
};

// Categories
export const getCategoriesApi = async () => {
  const response = await apiClient.get("/categories");
  return unwrapList(response.data);
};

export const getCategoryByIdApi = async (id) => {
  const response = await apiClient.get(`/categories/${id}`);
  return unwrapItem(response.data);
};

export const createCategoryApi = async (data) => {
  const response = await apiClient.post("/categories", data);
  return unwrapItem(response.data);
};

export const updateCategoryApi = async (id, data) => {
  const response = await apiClient.put(`/categories/${id}`, data);
  return unwrapItem(response.data);
};

export const deleteCategoryApi = async (id) => {
  const response = await apiClient.delete(`/categories/${id}`);
  return unwrapItem(response.data);
};

// Products
export const getProductsApi = async (params) => {
  const response = await apiClient.get("/products", { params });
  return unwrapList(response.data);
};

export const getProductByIdApi = async (id) => {
  const response = await apiClient.get(`/products/${id}`);
  return unwrapItem(response.data);
};

export const createProductApi = async (formDataOrData) => {
  const headers =
    formDataOrData instanceof FormData
      ? { "Content-Type": "multipart/form-data" }
      : { "Content-Type": "application/json" };

  const response = await apiClient.post("/products", formDataOrData, { headers });
  return unwrapItem(response.data);
};

export const updateProductApi = async (id, formDataOrData) => {
  const headers =
    formDataOrData instanceof FormData
      ? { "Content-Type": "multipart/form-data" }
      : { "Content-Type": "application/json" };

  const response = await apiClient.put(`/products/${id}`, formDataOrData, { headers });
  return unwrapItem(response.data);
};

export const deleteProductApi = async (id) => {
  const response = await apiClient.delete(`/products/${id}`);
  return unwrapItem(response.data);
};

// Orders & Status Confirmation
export const getOrdersApi = async (params) => {
  const response = await apiClient.get("/orders", { params });
  return unwrapList(response.data);
};

export const getOrderByIdApi = async (id) => {
  const response = await apiClient.get(`/orders/${id}`);
  return unwrapItem(response.data);
};

export const createOrderApi = async (data) => {
  const response = await apiClient.post("/orders", data);
  return unwrapItem(response.data);
};

export const updateOrderStatusApi = async (id, status, note) => {
  const response = await apiClient.patch(`/orders/${id}/status`, { status, note });
  return unwrapItem(response.data);
};

export const approveOrderApi = async (id) => {
  const response = await apiClient.patch(`/orders/${id}/approve`);
  return unwrapItem(response.data);
};

export const deleteOrderApi = async (id) => {
  const response = await apiClient.delete(`/orders/${id}`);
  return unwrapItem(response.data);
};

// Inventory & Stock
export const getInventoryApi = async () => {
  const response = await apiClient.get("/inventory");
  return unwrapList(response.data);
};

export const getStockMovementsApi = async () => {
  const response = await apiClient.get("/inventory/movements");
  return unwrapList(response.data);
};

export const recordStockApi = async (data) => {
  const response = await apiClient.post("/inventory/record", data);
  return unwrapItem(response.data);
};

// Overview / Analytics
export const getOverviewStatsApi = async () => {
  const response = await apiClient.get("/overview/stats");
  return unwrapItem(response.data);
};

export default apiClient;
