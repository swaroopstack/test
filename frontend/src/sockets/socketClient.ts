import { io, type Socket } from "socket.io-client";
import { API_BASE_URL } from "../services/apiClient";

let socket: Socket | null = null;

// One socket per logged-in session, created once the access token is known
// and torn down on logout. Components subscribe to events via `getSocket()`
// rather than each creating their own connection.
export function connectSocket(accessToken: string): Socket {
  if (socket?.connected) return socket;

  socket = io(API_BASE_URL, {
    auth: { token: accessToken },
    withCredentials: true,
    transports: ["websocket", "polling"],
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
