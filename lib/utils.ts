import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Gabung kelas tailwind secara dinamik dengan resolusi konflik
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
