"use client";

import { useState } from "react";

type Props = {
  text: string;
  filename: string;
  label?: string;
  className?: string;
};

/** Saves the text as a file on the user's computer. No server call. */
export function DownloadButton({ text, filename, label = "Download .md", className = "" }: Props) {
  const [done, setDone] = useState(false);

  function download(event: React.MouseEvent) {
    event.stopPropagation();
    try {
      const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      setDone(false);
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      className={`mono shrink-0 border px-2 py-1 text-[0.62rem] font-medium uppercase tracking-[0.1em] transition-colors duration-[180ms] active:scale-[0.97] ${
        done
          ? "border-blueprint bg-blueprint text-white"
          : "border-rule-soft text-ink-soft hover:border-blueprint hover:bg-tint hover:text-blueprint"
      } ${className}`}
      aria-live="polite"
    >
      {done ? "Saved" : label}
    </button>
  );
}
