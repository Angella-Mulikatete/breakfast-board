import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type Step = { label: string; hint?: string };

/** Progress through the three screens. Vertical (with hints) or a compact row. */
export function Steps({ steps, current, row }: { steps: Step[]; current: number; row?: boolean }) {
  return (
    <ol className={cn(row ? "flex flex-wrap items-center gap-x-4 gap-y-2" : "space-y-0")} aria-label="Progress">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.label} className={cn(row ? "flex gap-2" : "flex gap-3", !row && "relative pb-5 last:pb-0")} aria-current={active ? "step" : undefined}>
            {!row && i < steps.length - 1 && s.hint && (
              <span className="absolute left-[0.9375rem] top-8 h-[calc(100%-2.25rem)] w-px bg-white/50" aria-hidden />
            )}
            <span
              className={cn(
                "flex size-[1.875rem] shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                done && (row ? "bg-white/20 text-white" : "bg-white text-primary"),
                active && "bg-white text-primary",
                !done && !active && "border border-white/60 text-white",
              )}
            >
              {done ? <Check className="size-4" aria-label="Done" /> : i + 1}
            </span>
            <span className={cn("self-center", s.hint && "self-start")}>
              <span className={cn("block text-sm", active ? "font-semibold" : "text-white/85")}>{s.label}</span>
              {s.hint && <span className="block text-xs text-white/80">{s.hint}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export const FLOW: Step[] = [{ label: "Your name" }, { label: "Order and pay" }, { label: "Track it" }];
