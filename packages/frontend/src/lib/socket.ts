'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
    socket = io(backendUrl, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
  }
  return socket;
}

export function connectSocket(userId?: string, agentId?: string): Socket {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
    s.emit('authenticate', { userId, agentId });
  }
  return s;
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect();
  }
}

export function subscribeToProject(projectId: string): void {
  const s = getSocket();
  if (s.connected) {
    s.emit('subscribe:project', projectId);
  }
}

export function unsubscribeFromProject(projectId: string): void {
  const s = getSocket();
  if (s.connected) {
    s.emit('unsubscribe:project', projectId);
  }
}
