import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline" | "ghost";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark disabled:bg-line disabled:text-muted",
  outline: "border border-line bg-white text-brand hover:bg-brand-soft disabled:text-muted",
  ghost: "text-brand hover:bg-brand-soft",
};

/** Shared button styling for <button> and <Link>. */
export function buttonClass(variant: ButtonVariant = "primary", className?: string): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed",
    VARIANTS[variant],
    className,
  );
}
