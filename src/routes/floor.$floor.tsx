import { createFileRoute } from "@tanstack/react-router";
import { FloorPlanPage } from "@/pages/FloorPlanPage";

export const Route = createFileRoute("/floor/$floor")({
  head: () => ({ meta: [{ title: "Floor Plan — Katkoor Towers" }] }),
  component: function FloorRoute() {
    const { floor } = Route.useParams();
    return <FloorPlanPage floor={floor} />;
  },
});
