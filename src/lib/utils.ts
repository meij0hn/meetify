import clsx, { type ClassValue } from "clsx";

/** Gabung className kondisional (pengganti ringan tanpa tailwind-merge) */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
