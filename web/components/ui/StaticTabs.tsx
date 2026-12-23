import { cn } from "@/lib/cn";

/** Visual-only tab row; the first item is shown as active. */
export function StaticTabs({ items }: { items: string[] }) {
  return (
    <div className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
      {items.map((label, i) => (
        <span
          key={label}
          className={cn("whitespace-nowrap px-4 py-3 text-sm font-medium", i === 0 ? "border-b-2 border-brand text-brand" : "text-muted")}
        >
          {label}
        </span>
      ))}
    </div>
  );
}
