import axios from "axios";
import { disconnectSocket } from "./socket";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem("flowday_token", token);
    return;
  }
  delete api.defaults.headers.common.Authorization;
  localStorage.removeItem("flowday_token");
  disconnectSocket();
};

export const hydrateAuthToken = () => {
  const token = localStorage.getItem("flowday_token");
  if (token) setAuthToken(token);
  return token;
};

export default api;
