import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = { title: "Login | Vivid Market" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-secondary items-center justify-center p-margin-desktop relative overflow-hidden">
        <div className="relative z-10 text-center text-white max-w-md">
          <h2 className="text-headline-lg font-bold mb-stack-sm">Vivid Market</h2>
          <p className="text-body-lg opacity-80">
            Discover curated products from thousands of trusted sellers, all in one vibrant
            marketplace.
          </p>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-on-secondary-fixed/60 to-transparent" />
      </div>

      <div className="flex-1 flex items-center justify-center p-margin-mobile md:p-margin-desktop bg-background">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}