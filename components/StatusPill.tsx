import type { Status } from "@/lib/types";

const STYLES: Record<Status, string> = {
  confirmed: "border-blueprint/50 bg-tint text-blueprint",
  unclear: "border-warn-ink/40 bg-warn-fill text-warn-ink",
  missing: "border-fail-ink/40 bg-fail-fill text-fail-ink",
};

const LABELS: Record<Status, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};

export function StatusPill({ status }: { status: Status }) {
  return (
    <span
      className={`mono inline-flex shrink-0 items-center gap-1.5 border px-1.5 py-0.5 text-[0.6rem] font-medium uppercase tracking-[0.12em] ${STYLES[status]}`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 ${
          status === "confirmed"
            ? "bg-blueprint"
            : status === "unclear"
              ? "bg-warn-ink"
              : "bg-fail-ink"
        }`}
      />
      {LABELS[status]}
    </span>
  );
}
