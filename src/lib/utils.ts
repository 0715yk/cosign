import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind 클래스 합치기(shadcn 표준 도우미). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
