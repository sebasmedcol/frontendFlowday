import { io } from "socket.io-client";

let socketInstance = null;

export const getSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  return apiUrl.replace(/\/api\/?$/, "");
};

export const connectSocket = () => {
  const token = localStorage.getItem("flowday_token");
  if (!token) return null;
  if (socketInstance?.connected) return socketInstance;
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
  const url = getSocketUrl();
  socketInstance = io(url, {
    auth: { token },
    reconnection: true,
    transports: ["websocket", "polling"]
  });
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};

export const getSocket = () => socketInstance;
