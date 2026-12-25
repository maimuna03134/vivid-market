"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Icon from "@/components/ui/Icon";
import { registerSchema } from "@/lib/auth";
import { toast } from "@/lib/toast";
import { useAuth } from "@/components/auth/AuthContext";
import { auth } from "@/lib/firebase";
import { firebaseErrorMessage } from "@/lib/firebaseErrors";
import api from "@/lib/api";

const inputClass =
    "w-full h-12 pl-10 pr-4 bg-surface-container-lowest border rounded-lg outline-none transition-all focus:ring-2 focus:ring-primary-container/20 focus:border-primary-container";
const fieldClass = (hasError) => `${inputClass} ${hasError ? "border-error" : "border-outline-variant"}`;

const ROLES = [
    {
        value: "customer",
        icon: "shopping_bag",
        title: "Customer",
        subtitle: "Shop & Buy",
        description: "Browse products, place orders and track your deliveries.",
        color: "text-primary bg-primary-fixed"
    },
    {
        value: "seller",
        icon: "storefront",
        title: "Seller",
        subtitle: "Sell Products",
        description: "List products, manage orders and grow your own store.",
        color: "text-tertiary bg-tertiary-fixed"
    }
];

export default function RegisterForm() {
    const router = useRouter();
    const { registerWithEmail, loginWithGoogle, loginWithFacebook } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [socialLoading, setSocialLoading] = useState(null); // "google" | "facebook" | null

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            role: "customer",
            fullName: "",
            email: "",
            password: "",
            confirmPassword: "",
            terms: false
        }
    });

    const role = watch("role");

    async function onSubmit(data) {
        try {
            await registerWithEmail(data.email, data.password, data.fullName);
        } catch (err) {
            toast.error(firebaseErrorMessage(err));
            return;
        }

        try {
            await api.post("/user", { name: data.fullName, role: data.role });
        } catch {
            // api.js already shows a toast for this
        }

        await auth.signOut();
        toast.success("Account created! Please log in.");
        router.push(`/login?role=${data.role}`);
    }

    async function handleSocial(provider) {
        setSocialLoading(provider);
        try {
            if (provider === "google") await loginWithGoogle(role);
            else await loginWithFacebook(role);
            toast.success("Account created!");
            router.push(role === "seller" ? "/seller/dashboard" : "/");
        } catch (err) {
            toast.error(firebaseErrorMessage(err));
        } finally {
            setSocialLoading(null);
        }
    }

    return (
        <div className="w-full max-w-[560px] py-stack-lg">
            <div className="mb-stack-lg">
                <h1 className="text-headline-lg text-on-surface mb-1">Create Account</h1>
                <p className="text-on-surface-variant text-body-md">Join our vibrant ecosystem of creators and shoppers.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-stack-md">
                {/* Role selection cards */}
                <div className="space-y-1.5">
                    <label className="block text-label-md text-on-surface-variant">Select Role</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-stack-sm">
                        {ROLES.map((r) => {
                            const selected = role === r.value;
                            return (
                                <button
                                    key={r.value}
                                    type="button"
                                    onClick={() => setValue("role", r.value)}
                                    aria-pressed={selected}
                                    className={`relative text-left p-stack-sm rounded-lg border-2 transition-all ${selected ? "border-primary bg-primary-fixed/20" : "border-outline-variant hover:border-primary-container"
                                        }`}
                                >
                                    {selected && (
                                        <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                            <Icon name="check" className="text-white text-[14px]" />
                                        </span>
                                    )}
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${r.color}`}>
                                        <Icon name={r.icon} className="text-[18px]" />
                                    </div>
                                    <p className="font-bold text-body-sm text-on-surface">{r.title}</p>
                                    <p className="text-[11px] font-semibold text-primary mb-1">{r.subtitle}</p>
                                    <p className="text-[11px] text-on-surface-variant leading-snug">{r.description}</p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="fullName" className="block text-label-md text-on-surface-variant">
                        Full Name
                    </label>
                    <div className="relative">
                        <Icon name="person" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]" />
                        <input
                            id="fullName"
                            type="text"
                            placeholder="John Doe"
                            className={fieldClass(errors.fullName)}
                            {...register("fullName")}
                        />
                    </div>
                    {errors.fullName && <p className="text-label-md text-error">{errors.fullName.message}</p>}
                </div>

                <div className="space-y-1.5">
                    <label htmlFor="email" className="block text-label-md text-on-surface-variant">
                        Email Address
                    </label>
                    <div className="relative">
                        <Icon name="mail" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]" />
                        <input
                            id="email"
                            type="email"
                            placeholder="john@example.com"
                            className={fieldClass(errors.email)}
                            {...register("email")}
                        />
                    </div>
                    {errors.email && <p className="text-label-md text-error">{errors.email.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
                    <div className="space-y-1.5">
                        <label htmlFor="password" className="block text-label-md text-on-surface-variant">
                            Password
                        </label>
                        <div className="relative">
                            <Icon name="lock" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]" />
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                className={`${fieldClass(errors.password)} pr-10`}
                                {...register("password")}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
                            >
                                <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-[18px]" />
                            </button>
                        </div>
                        {errors.password && <p className="text-label-md text-error">{errors.password.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="confirmPassword" className="block text-label-md text-on-surface-variant">
                            Confirm
                        </label>
                        <div className="relative">
                            <Icon name="lock_reset" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]" />
                            <input
                                id="confirmPassword"
                                type={showConfirm ? "text" : "password"}
                                placeholder="••••••••"
                                className={`${fieldClass(errors.confirmPassword)} pr-10`}
                                {...register("confirmPassword")}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirm((v) => !v)}
                                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
                            >
                                <Icon name={showConfirm ? "visibility_off" : "visibility"} className="text-[18px]" />
                            </button>
                        </div>
                        {errors.confirmPassword && <p className="text-label-md text-error">{errors.confirmPassword.message}</p>}
                    </div>
                </div>

                <div className="flex items-start gap-3 py-1">
                    <input
                        id="terms"
                        type="checkbox"
                        className="mt-1 w-4 h-4 text-primary border-outline-variant rounded focus:ring-primary"
                        {...register("terms")}
                    />
                    <label htmlFor="terms" className="text-body-sm text-on-surface-variant">
                        I agree to the <Link href="#" className="text-primary hover:underline font-bold">Terms of Service</Link> and{" "}
                        <Link href="#" className="text-primary hover:underline font-bold">Privacy Policy</Link>.
                    </label>
                </div>
                {errors.terms && <p className="text-label-md text-error">{errors.terms.message}</p>}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-14 bg-primary-container text-on-primary font-bold text-lg rounded-xl hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-200 disabled:opacity-70"
                >
                    {isSubmitting ? "Creating account..." : "Create Account"}
                </button>

                <div className="relative py-stack-md">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-outline-variant" />
                    </div>
                    <div className="relative flex justify-center text-body-sm">
                        <span className="bg-background px-4 text-on-surface-variant">Or register with</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-stack-md">
                    <button
                        type="button"
                        onClick={() => handleSocial("google")}
                        disabled={!!socialLoading}
                        className="flex items-center justify-center gap-2 h-12 border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors active:scale-[0.98] disabled:opacity-60"
                    >
                        <Icon name="public" className="text-[18px]" />
                        <span className="text-label-md">{socialLoading === "google" ? "Connecting..." : "Google"}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSocial("facebook")}
                        disabled={!!socialLoading}
                        className="flex items-center justify-center gap-2 h-12 border border-outline-variant rounded-lg hover:bg-surface-container-low transition-colors active:scale-[0.98] disabled:opacity-60"
                    >
                        <Icon name="group" className="text-[18px]" />
                        <span className="text-label-md">{socialLoading === "facebook" ? "Connecting..." : "Facebook"}</span>
                    </button>
                </div>

                <p className="text-center mt-stack-lg text-body-sm text-on-surface-variant">
                    Already have an account?{" "}
                    <Link href="/login" className="text-primary-container font-bold hover:underline">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}