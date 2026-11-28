import { z } from "zod";

export function getUserRole(user) {
  return user?.role ?? null;
}

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean().optional()
});

export const registerSchema = z
  .object({
    role: z.enum(["customer", "seller"]),
    fullName: z.string().trim().min(2, "Enter your full name"),
    email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    terms: z.boolean().refine((v) => v === true, { message: "You must accept the Terms of Service" })
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });