"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import Icon from "@/components/ui/Icon";

// Wrap a role's pages with this: <ProtectedRoute allowedRoles={["seller"]}>...</ProtectedRoute>
// - not logged in -> redirect to /login
// - logged in but wrong role -> redirect to /not-authorized
export default function ProtectedRoute({ allowedRoles, children }) {
    const router = useRouter();
    const { user, role, loading, roleLoading } = useAuth();

    const checking = loading || (user && roleLoading);
    const authorized = !checking && user && allowedRoles.includes(role);

    useEffect(() => {
        if (checking) return;
        if (!user) {
            router.replace("/login");
        } else if (!allowedRoles.includes(role)) {
            router.replace("/not-authorized");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [checking, user, role]);

    if (!authorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Icon name="progress_activity" className="animate-spin text-[32px] text-primary" />
            </div>
        );
    }

    return children;
}