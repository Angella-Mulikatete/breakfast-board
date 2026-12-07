"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmountInput } from "@/components/ui/amount-input";
import { Input } from "@/components/ui/input";
import { rowsTotal, type ItemRow } from "@/lib/items";
import { formatUGX } from "@/lib/money";

// Item | price | remove. Shared by the column labels and every row.
const ROW_GRID = "grid grid-cols-[minmax(0,1fr)_7.5rem_2.25rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_11rem_2.75rem]";

export function ItemsEditor({
  rows,
  onChange,
  showTotal = true,
  showLabels = false,
  invalid,
}: {
  rows: ItemRow[];
  onChange: (rows: ItemRow[]) => void;
  /** Hide when the total is shown elsewhere (e.g. the order slip). */
  showTotal?: boolean;
  /** "Item" / "Price" labels above the columns. */
  showLabels?: boolean;
  invalid?: boolean;
}) {
  const update = (index: number, patch: Partial<ItemRow>) =>
    onChange(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-2">
      {showLabels && (
        <div className={`${ROW_GRID} text-xs font-medium text-muted-foreground`} aria-hidden>
          <span>Item</span>
          <span>Price</span>
        </div>
      )}
      {rows.map((row, index) => (
        <div key={index} className={ROW_GRID}>
          <Input
            aria-label={`Item ${index + 1}`}
            aria-invalid={invalid || undefined}
            placeholder={index === 0 ? "e.g. 2 chapati + tea" : "Item"}
            value={row.name}
            onChange={(e) => update(index, { name: e.target.value })}
            className="h-12 min-w-0"
          />
          <AmountInput
            aria-label={`Price for item ${index + 1} in UGX`}
            aria-invalid={invalid || undefined}
            placeholder="0"
            value={row.price}
            onChange={(price) => update(index, { price })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove item ${index + 1}`}
            disabled={rows.length === 1}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
            className="w-9 text-muted-foreground hover:bg-red-50 hover:text-destructive sm:w-11"
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <div className={showTotal ? "flex flex-wrap items-center justify-between gap-2" : undefined}>
        <button
          type="button"
          onClick={() => onChange([...rows, { name: "", price: "" }])}
          className={`flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-primary/40 bg-secondary/40 px-3 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${showTotal ? "" : "w-full sm:w-[calc(100%-3.25rem)]"}`}
        >
          <Plus className="size-4" /> Add another item
        </button>
        {showTotal && (
          <p className="text-sm">
            Total <span className="font-semibold tabular-nums">{formatUGX(rowsTotal(rows))}</span>
          </p>
        )}
      </div>
    </div>
  );
}
