import { Check } from "lucide-react";
import { formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

/**
 * Live progress of today's order: placed → bought → delivered, with times.
 * The data comes from a reactive Convex query, so it updates as Emma works.
 */
export function Tracker({
  placedAt,
  boughtAt,
  deliveredAt,
  className,
}: {
  placedAt: number;
  boughtAt?: number;
  deliveredAt?: number;
  className?: string;
}) {
  const stages = [
    { label: "Placed", at: placedAt, waiting: "" },
    { label: "Bought", at: boughtAt, waiting: "Waiting for Emma" },
    { label: "Delivered", at: deliveredAt, waiting: boughtAt ? "On the way" : "Later" },
  ];
  // The first stage without a time is the one in progress.
  const current = stages.findIndex((s) => s.at === undefined);
  const done = current === -1;

  return (
    <section aria-label="Order progress" className={cn("rounded-xl border bg-white p-4 sm:p-5", className)}>
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {done ? (
          "Completed"
        ) : (
          <>
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full rounded-full bg-primary opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            <span className="text-primary">Live</span>
            <span className="font-medium normal-case tracking-normal">· updates as Emma marks your order</span>
          </>
        )}
      </p>
      <ol className="mt-4 grid grid-cols-3">
        {stages.map((s, i) => {
          const reached = s.at !== undefined;
          const active = i === current;
          return (
            <li key={s.label} className="relative flex flex-col items-start" aria-current={active ? "step" : undefined}>
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute right-[calc(100%+0.25rem)] top-[0.875rem] h-0.5 w-[calc(100%-2.375rem)]",
                    reached ? "bg-primary" : "bg-border",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative flex size-[1.875rem] items-center justify-center rounded-full text-xs font-semibold",
                  reached && "bg-primary text-primary-foreground",
                  active && "border-2 border-primary bg-white text-primary",
                  !reached && !active && "border border-border bg-white text-muted-foreground",
                )}
              >
                {reached ? <Check className="size-4" aria-label="Done" /> : i + 1}
              </span>
              <span className={cn("mt-2 text-sm font-semibold", !reached && !active && "text-muted-foreground")}>
                {s.label}
              </span>
              <span className={cn("text-xs tabular-nums", active ? "font-medium text-primary" : "text-muted-foreground")}>
                {s.at !== undefined ? formatTime(s.at) : s.waiting}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
