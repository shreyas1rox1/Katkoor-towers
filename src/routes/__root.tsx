import { HeadContent, Link, Outlet, createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: () => (
    <>
      <HeadContent />
      <Outlet />
    </>
  ),
  notFoundComponent: () => (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", color: "#F5F1EC" }}>
      <div>
        <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400 }}>Page not found</h1>
        <p style={{ margin: "8px 0 20px", opacity: 0.6 }}>That page doesn’t exist.</p>
        <Link to="/" style={{ color: "#C9A96E" }}>Back to Katkoor Towers</Link>
      </div>
    </div>
  ),
});
