import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { Stroke } from 'src/types';
import { SOCKET_EVENTS } from 'src/constants';

interface SocketState {
  socket: Socket | null;
  isConnected: boolean;
  roomId: string | null;
  players: string[];
  userId: string | null;
  lessonId: string | null;
  connect: (roomId: string, userId: string, lessonId: string) => void;
  disconnect: () => void;
  emitStroke: (stroke: Stroke) => void;
  onStrokeReceived: (callback: (stroke: Stroke) => void) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  roomId: null,
  players: [],
  userId: null,
  lessonId: null,
  
  connect: (roomId: string, userId: string, lessonId: string) => {
    const { socket } = get();
    
    // Если уже подключены, не создаем новое подключение
    if (socket && socket.connected) {
      console.log('Already connected, joining room directly');
      socket.emit(SOCKET_EVENTS.JOIN_ROOM, { roomId, userId, lessonId });
      return;
    }
    
    // Если есть старое подключение, отключаем его
    if (socket) {
      socket.disconnect();
    }
    
    console.log('Connecting to WebSocket with:', { roomId, userId, lessonId });
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';
    console.log('WebSocket URL:', wsUrl);
    
    const newSocket = io(wsUrl);
    
    newSocket.on('connect', () => {
      console.log('WebSocket connected successfully');
      set({ isConnected: true, userId, lessonId, roomId });
      newSocket.emit(SOCKET_EVENTS.JOIN_ROOM, { roomId, userId, lessonId });
    });
    
    newSocket.on('disconnect', () => {
      console.log('WebSocket disconnected');
      set({ isConnected: false });
    });
    
    newSocket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });
    
    newSocket.on(SOCKET_EVENTS.ROOM_JOINED, (data: { roomId: string; players: string[] }) => {
      console.log('Received room-joined event:', data);
      set({ roomId: data.roomId, players: data.players });
    });
    
    newSocket.on(SOCKET_EVENTS.PLAYER_JOINED, (players: string[]) => {
      set({ players });
    });
    
    newSocket.on(SOCKET_EVENTS.PLAYER_LEFT, (players: string[]) => {
      set({ players });
    });
    
    newSocket.on(SOCKET_EVENTS.ROOM_FULL, () => {
      console.log('Room is full');
      alert('Room is full! Please try another room.');
    });
    
    set({ socket: newSocket });
  },
  
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false, roomId: null, players: [], userId: null, lessonId: null });
    }
  },
  
  emitStroke: (stroke: Stroke) => {
    const { socket, userId, lessonId } = get();
    if (socket && socket.connected && userId && lessonId) {
      const strokeWithUser = {
        ...stroke,
        userId: userId,
        lessonId: lessonId,
      };
      socket.emit(SOCKET_EVENTS.STROKE, strokeWithUser);
    }
  },
  
  onStrokeReceived: (callback: (stroke: Stroke) => void) => {
    const { socket } = get();
    if (socket) {
      socket.on(SOCKET_EVENTS.STROKE_RECEIVED, callback);
    }
  }
}));
