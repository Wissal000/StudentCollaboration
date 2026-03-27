// src/socket.js
import { io as ClientIO } from "socket.io-client";

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = ClientIO("http://localhost:4000", {
      withCredentials: true,
      autoConnect: false, // 🔥 IMPORTANT FIX
    });

    socket.connect(); // manual connect
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default socket;