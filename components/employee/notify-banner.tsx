"use client";

import { Bell, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLOCKED_HELP, enableWithToast, INSTALL_HELP } from "@/lib/push-help";
import type { usePush } from "@/lib/use-push";
import { cn } from "@/lib/utils";

/**
 * Invites an employee to get notified when Emma buys and delivers their order.
 * "row": icon, text and button on one line (wide spaces). "stack": button under the text.
 */
export function NotifyBanner({
  push,
  layout = "row",
  title = "Get notified when Emma buys and delivers your breakfast.",
  className,
}: {
  push: ReturnType<typeof usePush>;
  title?: string;
  layout?: "row" | "stack";
  className?: string;
}) {
  const { state, enable, disable } = push;
  if (state === "loading" || state === "unsupported") return null;

  if (state === "on") {
    return (
      <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground", className)}>
        <BellRing className="size-4 text-primary" aria-hidden /> Notifications are on for this device.
        <button
          type="button"
          onClick={() => disable()}
          className="cursor-pointer font-medium underline underline-offset-4 hover:text-foreground"
        >
          Turn off
        </button>
      </p>
    );
  }

  const hint =
    state === "needs-install"
      ? INSTALL_HELP
      : state === "denied"
        ? BLOCKED_HELP
        : "We'll send it to this device, even when the app is closed.";
  const canEnable = state === "off" || state === "busy";
  const stack = layout === "stack";

  return (
    <section
      aria-label="Notifications"
      className={cn(
        "flex gap-3 rounded-xl border border-primary/25 bg-secondary/50 p-4",
        stack ? "flex-col" : "flex-col sm:flex-row sm:items-center sm:gap-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden>
          <Bell className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug">{title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>
        </div>
      </div>
      {canEnable && (
        <Button
          size="sm"
          disabled={state === "busy"}
          onClick={() => enableWithToast(enable)}
          className={cn("shrink-0", stack ? "self-start sm:ml-12" : "self-start sm:self-auto")}
        >
          {state === "busy" ? "Turning on…" : "Turn on notifications"}
        </Button>
      )}
    </section>
  );
}
