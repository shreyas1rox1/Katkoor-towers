import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AMENITIES, GALLERY, LOCATION } from "./data";

type Section = "amenities" | "location" | "gallery";
const NAV: { id: Section; label: string }[] = [
  { id: "amenities", label: "Amenities" },
  { id: "location", label: "Location" },
  { id: "gallery", label: "Gallery" },
];

export function TowersHeader() {
  const [open, setOpen] = useState<Section | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="kt-header">
        <Link to="/" className="kt-logo">Katkoor Towers</Link>
        <nav className="kt-nav">
          <Link to="/residences" className="kt-navlink" activeProps={{ className: "kt-navlink active" }}>
            Residences
          </Link>
          <Link to="/owner" className="kt-navlink" activeProps={{ className: "kt-navlink active" }}>
            Owner
          </Link>
          <Link to="/agent" className="kt-navlink" activeProps={{ className: "kt-navlink active" }}>
            Agent
          </Link>
          {NAV.map((n) => (
            <button key={n.id} className={"kt-navlink" + (open === n.id ? " active" : "")} onClick={() => setOpen(open === n.id ? null : n.id)}>
              {n.label}
            </button>
          ))}
          <Link to="/book" className="kt-btn">Book a Private Tour</Link>
        </nav>
      </header>

      {open && (
        <div className="kt-overlay" onClick={() => setOpen(null)}>
          <div className="kt-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={open}>
            <button className="kt-close" onClick={() => setOpen(null)} aria-label="Close">×</button>
            <div className="kt-eyebrow">Katkoor Towers</div>
            <h2 className="kt-modal-title">{NAV.find((n) => n.id === open)!.label}</h2>

            {open === "amenities" && (
              <div className="kt-grid">
                {AMENITIES.map((a) => (
                  <div className="kt-card" key={a.name}>
                    <h3>{a.name}</h3>
                    <p>{a.note}</p>
                  </div>
                ))}
              </div>
            )}

            {open === "location" && (
              <div className="kt-summary" style={{ paddingTop: 8 }}>
                {LOCATION.map((l, i) => (
                  <div className="kt-row" key={l.place} style={i === LOCATION.length - 1 ? { borderBottom: 0 } : undefined}>
                    <span style={{ color: "inherit" }}>{l.place}</span>
                    <span style={{ color: "var(--brass)" }}>{l.time}</span>
                  </div>
                ))}
              </div>
            )}

            {open === "gallery" && (
              <div className="kt-gallery">
                {GALLERY.map((g) => (
                  <div className="kt-tile" key={g.name} style={{ backgroundImage: `linear-gradient(180deg, rgba(11,29,58,0) 45%, rgba(11,29,58,.85)), url(${g.img})` }}>
                    <span>{g.name}</span>
                  </div>
                ))}
              </div>
            )}

            {open !== "gallery" && <p className="kt-note" style={{ marginTop: 24 }}>Sample content — figures are placeholders.</p>}
          </div>
        </div>
      )}
    </>
  );
}
