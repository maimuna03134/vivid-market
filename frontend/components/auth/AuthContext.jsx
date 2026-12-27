"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { googleProvider, facebookProvider } from "@/lib/firebaseProviders";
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

    // Saves/updates the user in MongoDB. Call this right after any sign-in method.
    async function syncUser(name, role) {
        try {
            await api.post("/user", { name, role });
        } catch {
            // api.js already shows a toast for this
        }
    }

    // read the role again after the user is saved, so a new seller is not treated as a customer
    async function refreshRole(email) {
        try {
            const res = await api.get(`/user/role/${encodeURIComponent(email)}`);
            setRole(res.data.role || "customer");
        } catch {
            // api.js already shows a toast for this
        }
    }

    async function registerWithEmail(email, password, name) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (name) await updateProfile(cred.user, { displayName: name });
        return cred.user;
    }

    async function loginWithEmail(email, password) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        return cred.user;
    }

    // role is only used the first time this account signs in (new accounts default to "customer")
    async function loginWithGoogle(role = "customer") {
        const cred = await signInWithPopup(auth, googleProvider);
        await syncUser(cred.user.displayName, role);
        await refreshRole(cred.user.email);
        return cred.user;
    }

    async function loginWithFacebook(role = "customer") {
        const cred = await signInWithPopup(auth, facebookProvider);
        await syncUser(cred.user.displayName, role);
        await refreshRole(cred.user.email);
        return cred.user;
    }

    function logOut() {
        return signOut(auth);
    }

    const value = {
        user,
        loading,
        role,
        roleLoading,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        loginWithFacebook,
        syncUser,
        logOut
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}