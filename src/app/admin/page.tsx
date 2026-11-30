import type { Metadata } from "next";
import AdminPwaConsole from "@/components/AdminPwaConsole";

export const metadata: Metadata = {
  title: "TK Console — Trent Kelly Management PWA",
  description:
    "Live Analytics, Unified Inbox (Chat, Email, LinkedIn), Consultation Schedule, and Commercial Machinery Quotes for TK Turf Services.",
};

export default function AdminPage() {
  return <AdminPwaConsole />;
}
