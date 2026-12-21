import { createFileRoute } from "@tanstack/react-router";
import { BookPage } from "@/pages/BookPage";

export const Route = createFileRoute("/book")({
  head: () => ({ meta: [{ title: "Book a Private Tour — Katkoor Towers" }] }),
  component: BookPage,
});
