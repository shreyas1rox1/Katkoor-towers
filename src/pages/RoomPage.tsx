import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { IMG, PANO, ROOMS, clampFloor } from "@/data";
import { TowersHeader } from "@/TowersHeader";
import "@/towers.css";

export function RoomPage({ floor: rawFloor, room: rawRoom }: { floor: string; room: string }) {
  const n = clampFloor(rawFloor);
  const idx = Math.max(0, ROOMS.findIndex((r) => r.key === rawRoom));
  const room = ROOMS[idx];
  const navigate = useNavigate();

  const contRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const x = useRef(0); // current horizontal offset in px
  const drag = useRef({ active: false, lastX: 0, velocity: 0, raf: 0 });
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(true);

  const maxScroll = () => {
    const c = contRef.current, i = imgRef.current;
    if (!c || !i || !i.naturalHeight) return 0;
    return Math.max(0, i.naturalWidth * (c.clientHeight / i.naturalHeight) - c.clientWidth);
  };

  const apply = useCallback(() => {
    const max = maxScroll();
    x.current = Math.min(max, Math.max(0, x.current));
    if (imgRef.current) imgRef.current.style.transform = `translateX(${-x.current}px)`;
    setProgress(max > 0 ? x.current / max : 0);
  }, []);

  const center = useCallback(() => {
    x.current = maxScroll() / 2;
    apply();
  }, [apply]);

  // Re-center when the room changes or the window resizes.
  useEffect(() => {
    setHint(true);
    const t = setTimeout(() => setHint(false), 3200);
    window.addEventListener("resize", center);
    return () => { clearTimeout(t); window.removeEventListener("resize", center); cancelAnimationFrame(drag.current.raf); };
  }, [room.key, center]);

  const coast = useCallback(() => {
    const d = drag.current;
    if (d.active || Math.abs(d.velocity) < 0.4) return;
    d.velocity *= 0.93;
    x.current += d.velocity;
    apply();
    d.raf = requestAnimationFrame(coast);
  }, [apply]);

  const onDown = (e: React.PointerEvent) => {
    const d = drag.current;
    d.active = true; d.lastX = e.clientX; d.velocity = 0;
    cancelAnimationFrame(d.raf);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setHint(false);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.lastX;
    d.lastX = e.clientX;
    d.velocity = -dx;
    x.current -= dx;
    apply();
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    coast();
  };

  // Arrow keys pan the view; they also provide a non-pointer way to explore.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { x.current += 120; apply(); }
      else if (e.key === "ArrowLeft") { x.current -= 120; apply(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [apply]);

  return (
    <div className="kt">
      <TowersHeader />
      <div className="kt-pano" ref={contRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <img key={room.key} ref={imgRef} src={PANO[room.key]} alt={`${room.name} panorama`} draggable={false} onLoad={center} />
        <div className="kt-vignette" />
        {hint && <div className="kt-hint">Drag to explore</div>}
      </div>
      <div className="kt-pano-progress"><i style={{ width: `${progress * 100}%` }} /></div>

      <div className="kt-room-top">
        <Link to="/floor/$floor" params={{ floor: String(n) }} className="kt-back">← Back to Floor Plan</Link>
      </div>
      <div className="kt-room-bottom">
        <div className="kt-eyebrow" style={{ textAlign: "center" }}>Floor {n}</div>
        <h2 className="kt-room-title">{room.name}</h2>
        <div className="kt-thumbs">
          {ROOMS.map((r, i) => (
            <button
              key={r.key}
              className={"kt-th" + (i === idx ? " active" : "")}
              onClick={() => navigate({ to: "/room/$floor/$room", params: { floor: String(n), room: r.key } })}
              aria-label={r.name}
            >
              <img src={IMG[r.key]} alt="" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
