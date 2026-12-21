import { useEffect, useRef, useState } from "react";
import { FACTS, VIEWS, type TourView } from "@/data";
import { TowersHeader } from "@/TowersHeader";
import "@/towers.css";

export function TourPage() {
  const [tab, setTab] = useState<"outside" | "inside">("outside");
  const [current, setCurrent] = useState<TourView>(VIEWS[0]); // view whose info is shown
  const [prev, setPrev] = useState<TourView | null>(null); // outgoing video, kept until the new one is visible
  const [ready, setReady] = useState(false); // incoming video can play
  const [fading, setFading] = useState(false);
  const busy = useRef(false);

  const select = (id: number) => {
    if (id === current.id || busy.current) return;
    const next = VIEWS[id];
    busy.current = true;
    setTab(next.tab);
    setFading(true);
    setPrev(current);
    setReady(false);
    setCurrent(next);
  };

  // Reveal the new video once it can play (or after 2s regardless), then retire the old one.
  useEffect(() => {
    if (!prev) return;
    const t = setTimeout(() => setReady(true), 2000);
    return () => clearTimeout(t);
  }, [prev]);

  useEffect(() => {
    if (!prev || !ready) return;
    setFading(false);
    const t = setTimeout(() => {
      setPrev(null);
      busy.current = false;
    }, 900);
    return () => clearTimeout(t);
  }, [prev, ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        select(Math.min(current.id + 1, VIEWS.length - 1));
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(Math.max(current.id - 1, 0));
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  const initial = prev === null && !busy.current;
  const showCurrent = initial || ready;
  const typeLabel = current.tab === "outside" ? "Exterior" : "Interior";

  return (
    <div className="kt">
      <TowersHeader />

      <div className="kt-stage">
        <div className="kt-frame" style={{ backgroundColor: current.color }}>
          <span className="kt-placeholder">Video: {current.name}</span>
          {prev && <video key={`p${prev.id}`} className="visible" src={prev.video} poster={prev.poster} muted loop autoPlay playsInline />}
          <video
            key={`c${current.id}`}
            className={showCurrent ? "visible" : ""}
            src={current.video}
            poster={current.poster}
            muted
            loop
            autoPlay
            playsInline
            onCanPlay={() => setReady(true)}
            onError={() => setReady(true)}
          />
        </div>
      </div>

      <div className="kt-live"><i /> Live 3D Tour</div>

      <div className={"kt-info" + (fading ? " fading" : "")}>
        <div className="label">{typeLabel} · {String(current.id + 1).padStart(2, "0")} / {VIEWS.length}</div>
        <h2>{current.name}</h2>
        <div className="caption">{current.caption}</div>
        <div className="kt-facts">
          {FACTS.map((f) => (
            <div className="kt-fact" key={f}><i /><span>{f}</span></div>
          ))}
        </div>
      </div>

      <aside className="kt-panel">
        <div className="kt-panel-title">Choose Your View</div>
        <div className="kt-tabs">
          <button className={"kt-tab" + (tab === "outside" ? " active" : "")} onClick={() => setTab("outside")}>Outside</button>
          <button className={"kt-tab" + (tab === "inside" ? " active" : "")} onClick={() => setTab("inside")}>Inside</button>
        </div>
        <div className="kt-list">
          {VIEWS.filter((v) => v.tab === tab).map((v) => (
            <button key={v.id} className={"kt-item" + (v.id === current.id ? " active" : "")} onClick={() => select(v.id)}>
              <div className="kt-thumb" style={{ background: v.color }} />
              <div style={{ minWidth: 0 }}>
                <div className="kt-item-name">{v.name}</div>
                <div className="kt-item-type">{v.tab === "outside" ? "Exterior" : "Interior"}</div>
              </div>
            </button>
          ))}
        </div>
        <div className="kt-counter">{current.id + 1} of {VIEWS.length} views</div>
      </aside>
    </div>
  );
}
