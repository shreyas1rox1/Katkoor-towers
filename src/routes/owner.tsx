import { createFileRoute } from "@tanstack/react-router";
import { OwnerDashboardPage } from "@/pages/OwnerDashboardPage";

export const Route = createFileRoute("/owner")({
  head: () => ({ meta: [{ title: "Owner Dashboard — Katkoor Towers" }] }),
  component: OwnerDashboardPage,
});
