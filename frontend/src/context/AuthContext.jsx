import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

// Backend API base URL (keep this in one place so it's easy to change)
import API_BASE_URL from '../config';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/api/auth/me`);
            setUser(res.data);
        } catch (error) {
            console.error("Failed to fetch user", error);
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
        } finally {
            setLoading(false);
        }
    };

    const login = async (username, password) => {
        console.log("AuthContext: login called for", username);
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        try {
            const res = await axios.post(`${API_BASE_URL}/api/auth/login`, formData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            console.log("AuthContext: Login API success", res.data);
            const token = res.data.access_token;

            // Persist token + set default header
            localStorage.setItem('token', token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            // Optimistically set a minimal user object from the JWT so ProtectedRoute sees a user immediately
            try {
                const payload = jwtDecode(token);
                console.log("AuthContext: Decoded JWT", payload);
                setUser({
                    username: payload.sub,
                    role: payload.role,
                    family_id: payload.family_id ?? null,
                });
            } catch (e) {
                console.warn('Failed to decode JWT on login', e);
            }

            // Then load full user details from the backend (non-blocking for navigation)
            fetchUser();
        } catch (error) {
            console.error("AuthContext: Login failed", error);
            throw error;
        }
    };

    const loginWithGoogle = async (credential) => {
        const res = await axios.post(`${API_BASE_URL}/api/auth/google`, { token: credential });
        const token = res.data.access_token;

        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        await fetchUser();
    };

    const register = async (username, password, fullName, email) => {
        await axios.post(`${API_BASE_URL}/api/auth/register`, {
            username,
            password_hash: password, // Backend expects this field name
            full_name: fullName,
            email,
            role: 'family' // Default role
        });
    };

    const logout = () => {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, loginWithGoogle, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
