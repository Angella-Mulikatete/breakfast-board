"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** A personal reminder, kept on this device only. Emma's records don't change. */
export function GotChange({ orderId }: { orderId: string }) {
  const key = `breakfast-board:got-change:${orderId}`;
  const [checked, setChecked] = useState(() => localStorage.getItem(key) === "1");
  return (
    <label
      className={cn(
        "mt-6 inline-flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm font-medium transition-colors",
        checked ? "border-primary bg-secondary text-primary" : "border-primary/30 bg-secondary/60 hover:bg-secondary",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => {
          setChecked(e.target.checked);
          if (e.target.checked) localStorage.setItem(key, "1");
          else localStorage.removeItem(key);
        }}
        className="size-5 cursor-pointer accent-primary"
      />
      I&apos;ve got my change
    </label>
  );
}
