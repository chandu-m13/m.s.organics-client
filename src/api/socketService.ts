import { io, Socket } from 'socket.io-client';

// Socket.IO connects to the server root, not the API path
const SOCKET_URL = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:3000';

type EventCallback = (...args: any[]) => void;

class SocketService {
    private socket: Socket | null = null;
    private static instance: SocketService;
    // Queue to store listeners registered before socket connects
    private pendingListeners: Map<string, Set<EventCallback>> = new Map();

    private constructor() { }

    public static getInstance(): SocketService {
        if (!SocketService.instance) {
            SocketService.instance = new SocketService();
        }
        return SocketService.instance;
    }

    public connect(token: string): void {
        if (this.socket?.connected) return;

        this.socket = io(SOCKET_URL, {
            withCredentials: true, // Send cookies with handshake
            transports: ['polling', 'websocket'],
            autoConnect: true
        });

        this.socket.on('connect', () => {
            console.log('Socket connected:', this.socket?.id);
            // Register any pending listeners now that socket is connected
            this.flushPendingListeners();
        });

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected');
        });

        this.socket.on('connect_error', (err) => {
            console.error('Socket connection error:', err);
        });
    }

    private flushPendingListeners(): void {
        if (!this.socket) return;

        this.pendingListeners.forEach((callbacks, event) => {
            callbacks.forEach(callback => {
                console.log(`📎 Attaching pending listener for: ${event}`);
                this.socket!.on(event, callback);
            });
        });
        // Clear pending listeners after attaching
        this.pendingListeners.clear();
    }

    public disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        this.pendingListeners.clear();
    }

    public on(event: string, callback: EventCallback): void {
        if (this.socket?.connected) {
            // Socket is connected, attach directly
            this.socket.on(event, callback);
        } else {
            // Socket not connected yet, queue the listener
            console.log(`⏳ Queuing listener for: ${event} (socket not connected yet)`);
            if (!this.pendingListeners.has(event)) {
                this.pendingListeners.set(event, new Set());
            }
            this.pendingListeners.get(event)!.add(callback);
        }
    }

    public off(event: string, callback?: EventCallback): void {
        // Remove from socket if connected
        this.socket?.off(event, callback);

        // Also remove from pending listeners if present
        if (callback && this.pendingListeners.has(event)) {
            this.pendingListeners.get(event)!.delete(callback);
        }
    }

    public emit(event: string, ...args: any[]): void {
        if (this.socket?.connected) {
            this.socket.emit(event, ...args);
        } else {
            console.warn(`⚠️ Cannot emit ${event}: socket not connected`);
        }
    }

    public isConnected(): boolean {
        return !!this.socket?.connected;
    }
}

export const socketService = SocketService.getInstance();
