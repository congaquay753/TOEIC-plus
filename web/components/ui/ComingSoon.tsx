import { Badge } from "./Badge";
import { buttonClass, type ButtonVariant } from "./Button";

export function ComingSoon() {
  return <Badge tone="accent">Sắp có</Badge>;
}

/** A disabled button labelled as not yet implemented. */
export function ComingSoonButton({ label, variant = "primary" }: { label: string; variant?: ButtonVariant }) {
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" disabled className={buttonClass(variant)}>
        {label}
      </button>
      <ComingSoon />
    </span>
  );
}
