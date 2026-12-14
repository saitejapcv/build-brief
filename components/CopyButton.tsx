"use client";

import { useState } from "react";

type Props = {
  text: string;
  label?: string;
  className?: string;
  primary?: boolean;
};

export function CopyButton({ text, label = "Copy", className = "", primary = false }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function copy(event: React.MouseEvent) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 1800);
  }

  const tone =
    state === "copied"
      ? "border-blueprint bg-blueprint text-white"
      : state === "error"
        ? "border-fail-ink text-fail-ink"
        : primary
          ? "border-blueprint bg-blueprint text-white hover:border-blueprint-hover hover:bg-blueprint-hover"
          : "border-rule-soft text-ink-soft hover:border-blueprint hover:bg-tint hover:text-blueprint";

  return (
    <button
      type="button"
      onClick={copy}
      className={`mono shrink-0 border px-2 py-1 text-[0.62rem] font-medium uppercase tracking-[0.1em] transition-colors duration-[180ms] active:scale-[0.97] ${tone} ${className}`}
      aria-live="polite"
    >
      {state === "copied" ? "Copied" : state === "error" ? "Copy failed" : label}
    </button>
  );
}
