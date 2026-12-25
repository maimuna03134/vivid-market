import SellerShell from "@/components/seller/layout/SellerShell";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function SellerLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerShell>{children}</SellerShell>
    </ProtectedRoute>
  );
}