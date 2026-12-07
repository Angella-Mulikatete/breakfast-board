import type { Metadata } from "next";
import { EmmaBoard } from "@/components/emma/emma-board";

export const metadata: Metadata = {
  title: "Emma's list · Breakfast Board",
  manifest: "/emma.webmanifest",
  appleWebApp: { capable: true, title: "Emma's list" },
};

export default function EmmaPage() {
  return <EmmaBoard />;
}
