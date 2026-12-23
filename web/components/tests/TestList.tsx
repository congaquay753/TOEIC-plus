"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { TestSummary } from "@/types/test";
import { TestCard } from "./TestCard";

const ALL = "__all__";

export function TestList({ tests }: { tests: TestSummary[] }) {
  const [active, setActive] = useState(ALL);
  const collections = Array.from(new Set(tests.map((t) => t.collection)));
  const filters = [
    { key: ALL, label: "Tất cả", count: tests.length },
    ...collections.map((c) => ({ key: c, label: c, count: tests.filter((t) => t.collection === c).length })),
  ];
  const shown = active === ALL ? tests : tests.filter((t) => t.collection === active);

  return (
    <>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setActive(f.key)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              active === f.key ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand",
            )}
          >
            {f.label} <span className="opacity-70">{f.count}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((t) => (
          <TestCard key={t.id} test={t} />
        ))}
      </div>
    </>
  );
}
