import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BaseService from "../api/BaseService";
import { UserService } from "../api/User";
import { socketService } from "../api/socketService";

interface AuthContextType {
    isAuthenticated: boolean | null;
    isLoading: boolean;
    user: any | null; // You can refine this type based on your user interface
    checkAuth: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [user, setUser] = useState<any | null>(null);

    const checkAuth = async () => {
        try {
            setIsLoading(true);

            // With HttpOnly cookies, token is automatically sent
            // Try to fetch profile to verify auth
            const userData = await UserService.getProfile();
            setUser(userData);
            setIsAuthenticated(true);

            // Connect to WebSocket server after successful auth
            socketService.connect('');
        } catch (error) {
            //   console.error("Auth check failed:", error);
            setIsAuthenticated(false);
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            await UserService.logout();
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            // Disconnect WebSocket on logout
            socketService.disconnect();

            setIsAuthenticated(false);
            setUser(null);

            // Clear all auth data from localStorage
            // Tokens are in HttpOnly cookies, cleared by server
            localStorage.removeItem('userId');
            localStorage.removeItem('userName');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userCode');
        }
    }

    useEffect(() => {
        // Always check auth on mount (cookies sent automatically)
        checkAuth();
    }, []);

    const navigate = useNavigate();

    // Setup Axios interceptors to handle 401s globally within the React lifecycle
    useEffect(() => {
        const handleUnauthorized = async (error: any) => {
            // Check if the error is a 401 Unauthorized response
            if (error.response && error.response.status === 401) {
                const requestUrl = error.config?.url;

                // Ignore 401s from login or profile check to avoid loops
                if (requestUrl?.endsWith('/user/login') || requestUrl?.endsWith('/user/profile')) {
                    return Promise.reject(error);
                }

                // For other 401s, user is likely session-expired
                toast.error('Session expired. Please login again.', {
                    id: 'session-expired'
                });

                // Logout and redirect
                await logout();
                navigate('/login');
            }

            return Promise.reject(error);
        };

        // Add interceptor to both instances
        const interceptorId1 = axios.interceptors.response.use(
            (response) => response,
            handleUnauthorized
        );
        const interceptorId2 = BaseService.interceptors.response.use(
            (response: any) => response,
            handleUnauthorized
        );

        // Cleanup interceptors on unmount
        return () => {
            axios.interceptors.response.eject(interceptorId1);
            BaseService.interceptors.response.eject(interceptorId2);
        };
    }, [navigate, logout]); // Added logout to dependencies

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, user, checkAuth, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
