import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function formatDate(value?: string | Date) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
export const AUTH_URL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? API_URL;
