import axios from "axios";

const ROLE_CLAIM =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

export function saveToken(token: string) {
  localStorage.setItem("store_token", token);
}

export const getToken = (): string | null => {
  return localStorage.getItem("store_token");
};

export const removeToken = () => {
  localStorage.removeItem("store_token");
};

interface TokenPayload {
  sid?: string;
  id?: string;
  exp?: number;
  role?: string | string[];
  [ROLE_CLAIM]?: string | string[];
}

export const decodeToken = (token: string): TokenPayload | null => {
  try {
    return JSON.parse(atob(token.split(".")[1])) as TokenPayload;
  } catch {
    return null;
  }
};

export const getUserIdFromToken = (): string | null => {
  const token = getToken();
  if (!token) return null;
  const payload = decodeToken(token);
  return payload?.sid ?? payload?.id ?? null;
};

export const getRolesFromToken = (): string[] => {
  const token = getToken();
  if (!token) return [];
  const payload = decodeToken(token);
  if (!payload) return [];
  const role = payload[ROLE_CLAIM] ?? payload.role;
  return Array.isArray(role) ? role : role ? [role] : [];
};

export const isTokenValid = (): boolean => {
  const token = getToken();
  if (!token || token === "undefined" || token === "null") return false;
  const payload = decodeToken(token);
  if (!payload) return false;
  if (!payload.exp) return true;
  return payload.exp * 1000 > Date.now();
};

export const axiosRequest = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://store-api.softclub.tj/",
  timeout: 30000,
});

axiosRequest.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token && token !== "undefined" && token !== "null") {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosRequest.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.location.href = "/admin-login";
    }
    return Promise.reject(error);
  },
);

export const warmUpApi = () => {
  axiosRequest
    .get("Product/get-products", { params: { PageSize: 1 }, timeout: 60000 })
    .catch(() => {});
};
