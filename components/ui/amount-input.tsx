import { Input } from "@/components/ui/input";
import { formatAmountInput } from "@/lib/money";

/** An amount field with a fixed "UGX" label inside; formats as you type. */
export function AmountInput({
  value,
  onChange,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={`relative ${className ?? ""}`}>
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground"
      >
        UGX
      </span>
      <Input
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(formatAmountInput(e.target.value))}
        className="h-12 pl-12 text-right tabular-nums"
        {...props}
      />
    </div>
  );
}
