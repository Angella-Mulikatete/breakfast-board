"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatUGX, parseUGX } from "@/lib/money";
import { errorMessage } from "@/lib/utils";
import type { Row } from "./types";

/** Hand over food and change; anything not handed over carries forward. */

export function DeliverPanel({ row, onDone }: { row: Row; onDone: () => void }) {
  const deliver = useMutation(api.orders.deliver);
  const due = Math.max(row.changeDue, 0);
  const [given, setGiven] = useState(String(due));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const givenValue = parseUGX(given);
  const carried = givenValue === null ? null : row.changeDue - givenValue;

  return (
    <div className="space-y-3 rounded-lg border border-primary/40 bg-secondary/50 p-3">
      {due > 0 ? (
        <>
          <Label htmlFor={`given-${row._id}`}>Change you&apos;re handing over</Label>
          <div className="flex gap-2">
            <Input
              id={`given-${row._id}`}
              inputMode="numeric"
              value={given}
              onChange={(e) => setGiven(e.target.value)}
              className="min-w-0 tabular-nums"
            />
            <Button type="button" variant="outline" onClick={() => setGiven(String(due))}>
              All
            </Button>
            <Button type="button" variant="outline" onClick={() => setGiven("0")}>
              None
            </Button>
          </div>
          {carried !== null && carried > 0 && carried <= due && (
            <p className="text-sm">
              {formatUGX(carried)} will be carried forward as {row.personName}&apos;s credit.
            </p>
          )}
        </>
      ) : (
        <p className="text-sm">
          No change due.
          {row.changeDue < 0 && <> {row.personName} will owe you {formatUGX(-row.changeDue)}.</>}
        </p>
      )}
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button
          className="flex-1"
          disabled={saving}
          onClick={async () => {
            setError(null);
            const changeGiven = due > 0 ? givenValue : 0;
            if (changeGiven === null) return setError("Enter the change in whole shillings");
            setSaving(true);
            try {
              await deliver({ orderId: row._id, changeGiven });
              onDone();
            } catch (err) {
              setError(errorMessage(err));
            } finally {
              setSaving(false);
            }
          }}
        >
          Confirm delivered
        </Button>
        <Button variant="outline" onClick={onDone}>
          Back
        </Button>
      </div>
    </div>
  );
}
