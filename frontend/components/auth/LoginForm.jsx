"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Icon from "@/components/ui/Icon";
import { loginSchema } from "@/lib/auth";
import { toast } from "@/lib/toast";
import { useAuth } from "@/components/auth/AuthContext";
import { firebaseErrorMessage } from "@/lib/firebaseErrors";
import api from "@/lib/api";

const inputClass =
  "w-full h-12 pl-10 pr-4 bg-surface border rounded-lg outline-none transition-all focus:ring-2 focus:ring-primary-container/20 focus:border-primary";
const fieldClass = (hasError) => `${inputClass} ${hasError ? "border-error" : "border-outline-variant"}`;

const ROLE_REDIRECT = { customer: "/", seller: "/seller/dashboard", admin: "/admin/dashboard" };
const ROLE_LABEL = { customer: "Customer", seller: "Seller", admin: "Admin" };

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithEmail, loginWithGoogle, loginWithFacebook } = useAuth();
  // just a hint shown before login; the real redirect uses the role stored in the database
  const hintRole = ROLE_REDIRECT[searchParams.get("role")] ? searchParams.get("role") : "customer";

  const [showPassword, setShowPassword] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null); // "google" | "facebook" | null

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false }
  });

  // after any successful sign-in, look up the real role and redirect
  async function redirectByRole(email) {
    let finalRole = "customer";
    try {
      const res = await api.get(`/user/role/${encodeURIComponent(email)}`);
      if (ROLE_REDIRECT[res.data.role]) finalRole = res.data.role;
    } catch {
      // role fetch failed; api.js already showed a toast, default to customer
    }
    toast.success(`Logged in as ${ROLE_LABEL[finalRole]}`);
    router.push(ROLE_REDIRECT[finalRole]);
  }

  async function onSubmit(data) {
    let user;
    try {
      user = await loginWithEmail(data.email, data.password);
    } catch (err) {
      toast.error(firebaseErrorMessage(err));
      return;
    }
    await redirectByRole(user.email);
  }

  async function handleGoogle() {
    setSocialLoading("google");
    try {
      const user = await loginWithGoogle(hintRole);
      await redirectByRole(user.email);
    } catch (err) {
      toast.error(firebaseErrorMessage(err));
    } finally {
      setSocialLoading(null);
    }
  }

  async function handleFacebook() {
    setSocialLoading("facebook");
    try {
      const user = await loginWithFacebook(hintRole);
      await redirectByRole(user.email);
    } catch (err) {
      toast.error(firebaseErrorMessage(err));
    } finally {
      setSocialLoading(null);
    }
  }

  return (
    <div className="w-full max-w-[400px] flex flex-col">
      <header className="mb-stack-lg">
        <h1 className="text-headline-lg text-secondary mb-1">Welcome Back</h1>
        <p className="text-body-md text-on-surface-variant">
          Please enter your details to login to your account.
        </p>
        <span className="inline-flex items-center gap-1.5 mt-stack-sm bg-primary-fixed text-primary text-label-md font-bold px-3 py-1 rounded-full">
          <Icon name="person" className="text-[16px]" />
          Signing in as {ROLE_LABEL[hintRole]}
        </span>
      </header>

      <div className="bg-surface-container-lowest p-stack-lg border border-outline-variant rounded-lg shadow-sm">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-stack-md">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-label-md text-secondary uppercase">
              Email Address
            </label>
            <div className="relative">
              <Icon name="mail" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                className={fieldClass(errors.email)}
                {...register("email")}
              />
            </div>
            {errors.email && <p className="text-label-md text-error">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-end">
              <label htmlFor="password" className="text-label-md text-secondary uppercase">
                Password
              </label>
              <button
                type="button"
                onClick={() => toast.info("Password reset is coming soon")}
                className="text-body-sm text-primary font-semibold hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Icon name="lock" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`${fieldClass(errors.password)} pr-12`}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-secondary"
              >
                <Icon name={showPassword ? "visibility_off" : "visibility"} />
              </button>
            </div>
            {errors.password && <p className="text-label-md text-error">{errors.password.message}</p>}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="remember"
              type="checkbox"
              className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary-container"
              {...register("remember")}
            />
            <label htmlFor="remember" className="text-body-sm text-on-surface-variant cursor-pointer select-none">
              Remember me for 30 days
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[52px] bg-primary-container text-on-primary text-headline-sm rounded-lg flex items-center justify-center gap-2 mt-stack-lg shadow-lg hover:brightness-110 active:scale-[0.97] transition-all disabled:opacity-70"
          >
            {isSubmitting ? "Logging in..." : "Login"}
            {!isSubmitting && <Icon name="arrow_forward" />}
          </button>
        </form>

        <div className="relative my-stack-lg flex items-center">
          <div className="flex-grow border-t border-outline-variant" />
          <span className="flex-shrink mx-4 text-label-md text-on-surface-variant uppercase">Or continue with</span>
          <div className="flex-grow border-t border-outline-variant" />
        </div>

        <div className="grid grid-cols-2 gap-stack-md">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={!!socialLoading}
            className="flex items-center justify-center h-12 border border-outline-variant rounded-lg hover:bg-surface-container transition-colors disabled:opacity-60"
          >
            <Icon name="public" className="mr-2 text-[20px]" />
            <span className="text-label-md">{socialLoading === "google" ? "Connecting..." : "Google"}</span>
          </button>
          <button
            type="button"
            onClick={handleFacebook}
            disabled={!!socialLoading}
            className="flex items-center justify-center h-12 border border-outline-variant rounded-lg hover:bg-surface-container transition-colors disabled:opacity-60"
          >
            <Icon name="group" className="mr-2 text-[20px]" />
            <span className="text-label-md">{socialLoading === "facebook" ? "Connecting..." : "Facebook"}</span>
          </button>
        </div>
      </div>

      <footer className="mt-stack-lg text-center">
        <p className="text-body-md text-on-surface-variant">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-primary font-bold hover:underline decoration-2 underline-offset-4">
            Register
          </Link>
        </p>
      </footer>
    </div>
  );
}