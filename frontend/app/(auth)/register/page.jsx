import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "Create Account | Vivid Market" };

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-margin-mobile md:p-margin-desktop bg-background overflow-y-auto">
        <RegisterForm />
      </div>

      <div className="hidden lg:flex lg:w-3/5 bg-on-secondary-fixed items-center justify-center p-margin-desktop relative overflow-hidden">
        <div className="relative z-10 text-center text-white max-w-lg">
          <h2 className="text-headline-lg font-bold mb-stack-sm">Join Vivid Market</h2>
          <p className="text-body-lg opacity-80">
            Whether you're here to shop or to sell, your journey starts with one account.
          </p>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>
    </div>
  );
}