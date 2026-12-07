import type { ReactNode } from "react";
import { Coffee } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------- Layout: green panel + content ----------

export function Shell({
  step,
  topRight,
  panel,
  steps,
  children,
}: {
  step: 1 | 2 | 3;
  topRight: ReactNode;
  panel: ReactNode;
  steps?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(25rem,40%)_1fr] xl:grid-cols-[minmax(24rem,36%)_1fr]">
      <aside className="relative overflow-hidden bg-primary text-primary-foreground lg:sticky lg:top-0 lg:h-dvh">
        {/* Oversized step number, cropped by the panel edge. Decorative. */}
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-[6rem] -right-[3rem] hidden select-none text-[30rem] font-bold leading-none tracking-tighter text-white/[0.07] lg:block"
        >
          {step}
        </span>
        <div className="relative flex h-full flex-col gap-5 px-5 py-5 sm:px-8 lg:gap-8 lg:px-10 lg:py-12 xl:px-14">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 font-semibold">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white text-primary">
                <Coffee className="size-5" aria-hidden />
              </span>
              <span className="whitespace-nowrap">Breakfast Board</span>
            </span>
            <span className="whitespace-nowrap text-sm font-medium">{topRight}</span>
          </div>
          <div className="lg:my-auto">{panel}</div>
          {steps && <div className="hidden lg:block">{steps}</div>}
        </div>
      </aside>
      <main className="px-5 py-6 sm:px-8 sm:py-8 lg:flex lg:min-h-dvh lg:items-center lg:px-16 lg:py-12">
        <div className="mx-auto w-full max-w-4xl animate-fade-in">{children}</div>
      </main>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{children}</p>;
}

export function Headline({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1 className={cn("text-3xl font-bold leading-[1.12] tracking-[-0.03em] sm:text-4xl lg:text-[2.75rem] xl:text-5xl", className)}>
      {children}
    </h1>
  );
}

export function NotYou({ name, onSignOut }: { name: string; onSignOut: () => void }) {
  return (
    <button
      type="button"
      onClick={onSignOut}
      className="shrink-0 cursor-pointer whitespace-nowrap rounded text-sm font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      Not {name}?
    </button>
  );
}

export function Greeting({ name, onSignOut }: { name: string; onSignOut: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Headline className="min-w-0 truncate">Hi, {name}</Headline>
      <NotYou name="you" onSignOut={onSignOut} />
    </div>
  );
}
