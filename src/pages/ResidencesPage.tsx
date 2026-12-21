import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { IMG, TOTAL_FLOORS, floorInfo } from "@/data";
import { TowersHeader } from "@/TowersHeader";
import "@/towers.css";

// Measured against tower_front.jpg (fractions of image height): the floors start at 10.1%, the top
// (penthouse) band is 4.27% tall, and the 26 regular floors below it share the rest down to 91%.
const TOP = 0.1013;
const PENT_H = 0.0427;
const REG_H = (0.91 - (TOP + PENT_H)) / (TOTAL_FLOORS - 1);

function zoneBox(n: number) {
  if (n === TOTAL_FLOORS) return { top: TOP, height: PENT_H };
  const fromTop = TOTAL_FLOORS - 1 - n; // floor 26 is the first regular row
  return { top: TOP + PENT_H + fromTop * REG_H, height: REG_H };
}

export function ResidencesPage() {
  const navigate = useNavigate();
  const [floor, setFloor] = useState<number | null>(null);
  const info = floor ? floorInfo(floor) : null;

  const open = (n: number) => navigate({ to: "/floor/$floor", params: { floor: String(n) } });

  return (
    <div className="kt">
      <TowersHeader />
      <div className="kt-res">
        <div className="kt-res-tower">
          <div className="kt-tower" style={{ aspectRatio: "1530 / 2720" }}>
            <img src={IMG.tower} alt="Katkoor Towers" draggable={false} />
            {Array.from({ length: TOTAL_FLOORS }, (_, i) => TOTAL_FLOORS - i).map((n) => {
              const b = zoneBox(n);
              return (
                <button
                  key={n}
                  className={"kt-zone" + (floor === n ? " active" : "")}
                  style={{ top: `${b.top * 100}%`, height: `${b.height * 100}%` }}
                  onMouseEnter={() => setFloor(n)}
                  onFocus={() => setFloor(n)}
                  onClick={() => open(n)}
                  aria-label={`Floor ${n}`}
                >
                  <span className="kt-zone-label">
                    <b>{n}</b>
                    <small>{floorInfo(n).type.replace("The ", "")}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="kt-res-info" style={{ backgroundImage: `linear-gradient(90deg, #0B1D3A 0%, rgba(11,29,58,.88) 45%, rgba(11,29,58,.7)), url(${IMG.building})` }}>
          <div className="kt-eyebrow">{info ? info.type : "Residences"}</div>
          <h1 className="kt-res-title">{info ? `Floor ${info.n}` : "Choose Your Floor"}</h1>
          <p className="kt-res-desc">
            {info ? info.blurb : "Move your cursor over any floor of the tower to explore it. Click to open the floor plan and step inside each room."}
          </p>
          <div className="kt-stats">
            <div><b>{TOTAL_FLOORS}</b><span>Floors</span></div>
            <div><b>{info ? info.sqft : "2,400"}</b><span>Sq Ft</span></div>
            <div><b>{info ? info.beds : 3}</b><span>Bedrooms</span></div>
          </div>
          <div className="kt-res-actions">
            <button className="kt-btn solid" onClick={() => open(info?.n ?? 15)}>View Floor Plan</button>
            <Link to="/book" className="kt-btn">Book a Private Tour</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
