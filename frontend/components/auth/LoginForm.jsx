"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Icon from "@/components/ui/Icon";
import { loginSchema } from "@/lib/auth";
import { toast } from "@/lib/toast";

const inputClass =
    "w-full h-12 pl-10 pr-4 bg-surface border rounded-lg outline-none transition-all focus:ring-2 focus:ring-primary-container/20 focus:border-primary";
const fieldClass = (hasError) => `${inputClass} ${hasError ? "border-error" : "border-outline-variant"}`;

export default function LoginForm() {
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "", remember: false }
    });

    async function onSubmit(data) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        // TODO (backend): POST /api/auth/login, set the JWT cookie, then redirect by role
        toast.info("Login isn't connected to the backend yet");
    }

    return (
        <div className="w-full max-w-[400px] flex flex-col">
            <header className="mb-stack-lg">
                <h1 className="text-headline-lg text-secondary mb-1">Welcome Back</h1>
                <p className="text-body-md text-on-surface-variant">
                    Please enter your details to login to your account.
                </p>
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
                        onClick={() => toast.info("Google sign-in is coming soon")}
                        className="flex items-center justify-center h-12 border border-outline-variant rounded-lg hover:bg-surface-container transition-colors"
                    >
                        <Icon name="public" className="mr-2 text-[20px]" />
                        <span className="text-label-md">Google</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => toast.info("Facebook sign-in is coming soon")}
                        className="flex items-center justify-center h-12 border border-outline-variant rounded-lg hover:bg-surface-container transition-colors"
                    >
                        <Icon name="group" className="mr-2 text-[20px]" />
                        <span className="text-label-md">Facebook</span>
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

            <div className="mt-auto pt-stack-lg flex justify-center gap-stack-md">
                <Link href="#" className="text-body-sm text-on-surface-variant hover:text-secondary">
                    Privacy Policy
                </Link>
                <span className="text-on-surface-variant text-body-sm">•</span>
                <Link href="#" className="text-body-sm text-on-surface-variant hover:text-secondary">
                    Terms of Service
                </Link>
            </div>
        </div>
    );
}