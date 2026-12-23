import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "brand" | "accent" | "muted" | "ok" | "bad";

const TONES: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand",
  accent: "bg-accent/10 text-accent",
  muted: "bg-page text-muted",
  ok: "bg-ok/10 text-ok",
  bad: "bg-bad/10 text-bad",
};

export function Badge({ tone = "brand", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold", TONES[tone], className)}>
      {children}
    </span>
  );
}
