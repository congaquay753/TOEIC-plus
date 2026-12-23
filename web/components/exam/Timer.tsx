"use client";
import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatRemaining, msUntil } from "@/lib/exam/time";

const WARNING_MS = 5 * 60 * 1000;

/** Counts down to `deadline` (epoch ms). Calls onExpire once when it reaches zero. onExpire must be stable. */
export function Timer({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [remaining, setRemaining] = useState(() => msUntil(deadline));
  const firedRef = useRef(false);

  useEffect(() => {
    const fireIfExpired = (ms: number) => {
      if (ms === 0 && !firedRef.current) {
        firedRef.current = true;
        onExpire();
      }
    };
    fireIfExpired(msUntil(deadline));
    const id = window.setInterval(() => {
      const ms = msUntil(deadline);
      setRemaining(ms);
      fireIfExpired(ms);
    }, 1000);
    return () => window.clearInterval(id);
  }, [deadline, onExpire]);

  return (
    <span
      role="timer"
      aria-label="Thời gian còn lại"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums",
        remaining <= WARNING_MS ? "bg-accent/10 text-accent" : "bg-brand-soft text-brand",
      )}
    >
      <Clock className="h-4 w-4" />
      {formatRemaining(remaining)}
    </span>
  );
}
