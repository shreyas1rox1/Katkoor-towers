import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { FP_HOTSPOTS, FP_SIZE, IMG, ROOMS, TOTAL_FLOORS, clampFloor, floorInfo, type RoomKey } from "@/data";
import { TowersHeader } from "@/TowersHeader";
import "@/towers.css";

const ZOOM_MS = 620;

export function FloorPlanPage({ floor: rawFloor }: { floor: string }) {
  const n = clampFloor(rawFloor);
  const info = floorInfo(n);
  const navigate = useNavigate();
  const [hover, setHover] = useState<RoomKey | null>(null);
  const [leaving, setLeaving] = useState<RoomKey | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Zoom into the clicked room on the plan, then open its panorama.
  const go = (room: RoomKey) => {
    if (leaving) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const open = () => navigate({ to: "/room/$floor/$room", params: { floor: String(n), room } });
    if (reduce) return open();
    setLeaving(room);
    timer.current = setTimeout(open, ZOOM_MS);
  };

  const active = leaving ?? hover;
  const origin = leaving
    ? `${(FP_HOTSPOTS[leaving].label.x / FP_SIZE.w) * 100}% ${(FP_HOTSPOTS[leaving].label.y / FP_SIZE.h) * 100}%`
    : "50% 50%";

  return (
    <div className="kt kt-scroll">
      <TowersHeader />
      <div className={"kt-page kt-fp" + (leaving ? " leaving" : "")} style={{ maxWidth: 920, textAlign: "center" }}>
        <div style={{ textAlign: "left" }}>
          <Link to="/residences" className="kt-back">← Back to Building</Link>
        </div>
        <div className="kt-eyebrow kt-rise" style={{ marginTop: 18, ["--d" as string]: "0.05s" }}>Floor {n} — {info.type}</div>
        <h1 className="kt-rise" style={{ ["--d" as string]: "0.15s" }}>{info.planTitle}</h1>
        <p className="kt-sub kt-rise" style={{ ["--d" as string]: "0.25s" }}>
          {info.sqft} sq ft · {info.beds} bedrooms · floor {n} of {TOTAL_FLOORS}
        </p>

        <div className="kt-fp-scene">
          <div
            className={"kt-fp-stage" + (active ? " has-hover" : "") + (leaving ? " zooming" : "")}
            style={{ transformOrigin: origin }}
          >
            <img className="kt-fp-img" src={IMG.floorplan} alt={`${info.planTitle}, floor ${n}`} draggable={false} />

            <svg className="kt-fp-svg" viewBox={`0 0 ${FP_SIZE.w} ${FP_SIZE.h}`} preserveAspectRatio="none">
              {ROOMS.map((r) =>
                FP_HOTSPOTS[r.key].polys.map((pts, i) => (
                  <polygon
                    key={r.key + i}
                    points={pts}
                    className={"kt-poly" + (active === r.key ? " on" : "")}
                    onMouseEnter={() => setHover(r.key)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => go(r.key)}
                  />
                )),
              )}
            </svg>

            {ROOMS.map((r, i) => {
              const l = FP_HOTSPOTS[r.key].label;
              return (
                <button
                  key={r.key}
                  className={"kt-pin" + (active === r.key ? " on" : "")}
                  style={{ left: `${(l.x / FP_SIZE.w) * 100}%`, top: `${(l.y / FP_SIZE.h) * 100}%`, ["--d" as string]: `${1 + i * 0.15}s` }}
                  onMouseEnter={() => setHover(r.key)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(r.key)}
                  onBlur={() => setHover(null)}
                  onClick={() => go(r.key)}
                  aria-label={`Step inside the ${r.name}`}
                >
                  <i />
                  <span>{r.name}</span>
                </button>
              );
            })}
          </div>
          <p className="kt-fp-hint kt-rise" style={{ ["--d" as string]: "1.4s" }}>Click a room to step inside</p>
        </div>

        <h2 className="kt-h3 kt-rise" style={{ textAlign: "left", ["--d" as string]: "0.9s" }}>Step Inside</h2>
        <div className="kt-room-grid">
          {ROOMS.map((r, i) => (
            <Link
              key={r.key}
              to="/room/$floor/$room"
              params={{ floor: String(n), room: r.key }}
              className={"kt-room kt-rise" + (active === r.key ? " on" : "")}
              style={{ ["--d" as string]: `${1 + i * 0.08}s` }}
              onMouseEnter={() => setHover(r.key)}
              onMouseLeave={() => setHover(null)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                go(r.key);
              }}
            >
              <img src={IMG[r.key]} alt={r.name} loading="lazy" />
              <span>{r.name}</span>
            </Link>
          ))}
        </div>

        <div className="kt-actions kt-rise" style={{ justifyContent: "center", gap: 12, ["--d" as string]: "1.3s" }}>
          {n > 1 && <Link to="/floor/$floor" params={{ floor: String(n - 1) }} className="kt-btn">← Floor {n - 1}</Link>}
          <Link to="/book" className="kt-btn solid">Book a Private Tour</Link>
          {n < TOTAL_FLOORS && <Link to="/floor/$floor" params={{ floor: String(n + 1) }} className="kt-btn">Floor {n + 1} →</Link>}
        </div>
      </div>
    </div>
  );
}
