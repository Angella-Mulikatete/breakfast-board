"use client";

import { Bell, BellOff, BellRing } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BLOCKED_HELP, enableWithToast, INSTALL_HELP } from "@/lib/push-help";
import type { usePush } from "@/lib/use-push";

/** Emma's header control for new-order alerts. */
export function NotifyButton({ push }: { push: ReturnType<typeof usePush> }) {
  const { state, enable, disable } = push;
  if (state === "loading" || state === "unsupported") return null;

  if (state === "on") {
    return (
      <Button
        size="sm"
        variant="secondary"
        onClick={() => confirm("Turn off new-order alerts on this device?") && disable()}
      >
        <BellRing /> Alerts on
      </Button>
    );
  }
  if (state === "denied") {
    return (
      <Button size="sm" variant="secondary" onClick={() => toast(BLOCKED_HELP)}>
        <BellOff /> Alerts blocked
      </Button>
    );
  }
  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={state === "busy"}
      onClick={() =>
        state === "needs-install" ? toast("Add to Home Screen first", { description: INSTALL_HELP }) : enableWithToast(enable)
      }
    >
      <Bell /> {state === "busy" ? "Turning on…" : "Turn on alerts"}
    </Button>
  );
}
