import { createFileRoute } from "@tanstack/react-router";
import { RoomPage } from "@/pages/RoomPage";

export const Route = createFileRoute("/room/$floor/$room")({
  head: () => ({ meta: [{ title: "Room — Katkoor Towers" }] }),
  component: function RoomRoute() {
    const { floor, room } = Route.useParams();
    return <RoomPage floor={floor} room={room} />;
  },
});
