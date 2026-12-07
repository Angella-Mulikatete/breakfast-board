"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { formatLongDate, shiftDate } from "@/lib/dates";
import { useToday } from "@/lib/hooks";
import type { Listener } from "@/lib/push";
import { useNotificationToasts } from "@/lib/use-notification-toasts";
import { usePush } from "@/lib/use-push";
import { DayOrders } from "./day-orders";
import { NotifyButton } from "./notify-button";

const EMMA: Listener = { kind: "emma" };

export function EmmaBoard() {
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? today;
  const push = usePush(EMMA);
  useNotificationToasts(EMMA);

  return (
    <>
      <PageHeader title="Emma's list" date={day ? formatLongDate(day) : " "} wide>
        {day && today && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              aria-label="Previous day"
              onClick={() => setPicked(shiftDate(day, -1))}
            >
              <ChevronLeft />
            </Button>
            <input
              type="date"
              aria-label="Pick a date"
              value={day}
              max={today}
              onChange={(e) => e.target.value && setPicked(e.target.value)}
              className="h-9 rounded-md bg-white/15 px-2 text-sm text-primary-foreground [color-scheme:dark]"
            />
            <Button
              size="sm"
              variant="secondary"
              aria-label="Next day"
              disabled={day >= today}
              onClick={() => setPicked(shiftDate(day, 1))}
            >
              <ChevronRight />
            </Button>
            {day !== today && (
              <Button size="sm" variant="secondary" onClick={() => setPicked(null)}>
                Today
              </Button>
            )}
            <span className="ml-auto">
              <NotifyButton push={push} />
            </span>
          </div>
        )}
      </PageHeader>
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">{day && <DayOrders key={day} day={day} />}</main>
    </>
  );
}
