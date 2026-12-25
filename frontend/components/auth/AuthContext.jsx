"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState(null);
    const [roleLoading, setRoleLoading] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            setLoading(false);

            if (!currentUser) {
                setRole(null);
                return;
            }

            setRoleLoading(true);
            try {
                const res = await api.get(`/user/role/${encodeURIComponent(currentUser.email)}`);
                setRole(res.data.role || "customer");
            } catch {
                setRole("customer");
            } finally {
                setRoleLoading(false);
            }
        });
        return unsubscribe;
    }, []);

    async function registerWithEmail(email, password, name) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name) await updateProfile(cred.user, { displayName: name });
        return cred.user;
    }

    async function loginWithEmail(email, password) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        return cred.user;
    }

    function logOut() {
        return signOut(auth);
    }

    const value = { user, loading, role, roleLoading, registerWithEmail, loginWithEmail, logOut };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}