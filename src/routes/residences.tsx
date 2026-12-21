import { createFileRoute } from "@tanstack/react-router";
import { ResidencesPage } from "@/pages/ResidencesPage";

export const Route = createFileRoute("/residences")({
  head: () => ({ meta: [{ title: "Residences — Katkoor Towers" }] }),
  component: ResidencesPage,
});
