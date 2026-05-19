import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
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
        } catch {
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // -------------------------
    // LOGIN
    // -------------------------
    const login = async (username, password) => {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        const res = await axios.post(
            `${API_BASE_URL}/api/auth/login`,
            formData,
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        const token = res.data.access_token;
        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        try {
            const payload = jwtDecode(token);
            setUser({
                username: payload.sub,
                role: payload.role,
                family_id: payload.family_id ?? null,
            });
        } catch {}

        await fetchUser();
    };

    // -------------------------
    // GOOGLE LOGIN
    // -------------------------
    const loginWithGoogle = async (credential) => {
        const res = await axios.post(
            `${API_BASE_URL}/api/auth/google`,
            { id_token: credential },
            { headers: { 'Content-Type': 'application/json' } }
        );

        const token = res.data.access_token;
        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        await fetchUser();
    };

    // -------------------------
    // REGISTER
    // -------------------------
    const register = async (username, password, fullName, email) => {
        await axios.post(`${API_BASE_URL}/api/auth/register`, {
            username,
            password_hash: password,
            full_name: fullName,
            email,
            role: 'family',
        });
    };

    // -------------------------
    // LOGOUT
    // -------------------------
    const logout = () => {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                loginWithGoogle,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
