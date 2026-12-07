import { Coffee } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  date,
  children,
  wide,
}: {
  title: string;
  date: ReactNode;
  children?: ReactNode;
  wide?: boolean;
}) {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className={`mx-auto px-4 pb-5 pt-6 ${wide ? "max-w-5xl" : "max-w-xl"}`}>
        <div className="flex items-center gap-2 text-sm font-medium opacity-90">
          <Coffee className="size-4" aria-hidden /> {title}
        </div>
        <h1 className="mt-1 text-2xl font-bold">{date}</h1>
        {children}
      </div>
    </header>
  );
}
