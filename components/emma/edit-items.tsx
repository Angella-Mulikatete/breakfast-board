"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ItemsEditor } from "@/components/items-editor";
import { itemsFromRows, rowsFromItems } from "@/lib/items";
import { errorMessage } from "@/lib/utils";
import type { Row } from "./types";

/** Emma corrects items and prices (only while the order is still "To buy"). */

export function EditItems({ row, onDone }: { row: Row; onDone: () => void }) {
  const editItems = useMutation(api.orders.editItems);
  const [rows, setRows] = useState(() => rowsFromItems(row.items));
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-3 rounded-lg border bg-muted/40 p-3">
      <ItemsEditor rows={rows} onChange={setRows} />
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button
          className="flex-1"
          onClick={async () => {
            const items = itemsFromRows(rows);
            if (typeof items === "string") return setError(items);
            try {
              await editItems({ orderId: row._id, items });
              onDone();
            } catch (err) {
              setError(errorMessage(err));
            }
          }}
        >
          Save prices
        </Button>
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
