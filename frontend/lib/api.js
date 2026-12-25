import axios from "axios";
import { auth } from "@/lib/firebase";
import { toast } from "./toast";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL
});

// attach the current user's Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Surface backend error messages (from errorMiddleware.js) as toasts automatically
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || "Something went wrong";
    toast.error(message);
    return Promise.reject(error);
  }
);

export default api;