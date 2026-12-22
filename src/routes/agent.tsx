import { createFileRoute } from "@tanstack/react-router";
import { AgentDashboardPage } from "@/pages/AgentDashboardPage";

export const Route = createFileRoute("/agent")({
  head: () => ({ meta: [{ title: "Agent Dashboard — Katkoor Towers" }] }),
  component: AgentDashboardPage,
});
