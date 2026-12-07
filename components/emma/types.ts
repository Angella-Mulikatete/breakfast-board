import type { FunctionReturnType } from "convex/server";
import type { api } from "@/convex/_generated/api";

export type Row = FunctionReturnType<typeof api.orders.forDay>[number];
export type Status = Row["status"];
export type Filter = "all" | Status;
export type SortKey = "name" | "time" | "total" | "cash" | "change";
export type Sort = { key: SortKey; dir: "asc" | "desc" } | null;
export type Mode = "view" | "edit" | "deliver";
