import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function HeroBanner({
  eyebrow,
  title,
  description,
  tone = "light",
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  tone?: "light" | "dark";
  children?: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <section
      className={cn(
        "relative mb-6 overflow-hidden rounded-3xl border",
        dark ? "border-brand-dark bg-brand-dark text-white" : "border-line bg-linear-to-r from-brand-soft to-white",
      )}
    >
      <div className="relative z-10 max-w-xl p-6 lg:p-10">
        {eyebrow && (
          <p className={cn("mb-3 text-xs font-bold uppercase tracking-widest", dark ? "text-amber-300" : "text-brand")}>{eyebrow}</p>
        )}
        <h2 className="text-2xl font-bold leading-tight lg:text-4xl">{title}</h2>
        {description && <p className={cn("mt-3", dark ? "text-white/80" : "text-muted")}>{description}</p>}
        {children && <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
      <Image
        src="/media/mascot.png"
        alt=""
        width={627}
        height={563}
        className="pointer-events-none absolute -bottom-6 right-0 hidden w-56 opacity-90 sm:block lg:w-72"
      />
    </section>
  );
}
