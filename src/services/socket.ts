import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const connectSocket = (walletAddress: string) => {
    if (socket) return socket;

    // Use environment variable for socket URL, fallback to localhost for safety but warn
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
    socket = io(socketUrl);

    socket.on('connect', () => {
        socket?.emit('join_room', walletAddress);
    });

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const getSocket = () => socket;
