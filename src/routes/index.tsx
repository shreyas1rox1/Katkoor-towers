import { createFileRoute } from "@tanstack/react-router";
import { TourPage } from "@/pages/TourPage";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Katkoor Towers" }] }),
  component: TourPage,
});
