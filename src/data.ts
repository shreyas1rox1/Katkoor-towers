// MOCK DATA ONLY — no database calls. Replace these with Supabase queries later.
// Keep the exported shapes stable so swapping in a backend is a one-file change.

export type TourView = {
  id: number;
  name: string;
  tab: "outside" | "inside";
  caption: string;
  color: string;
  video: string;
  poster?: string;
};

const BASE = "/images/";
export const IMG = {
  building: BASE + "building.jpg",
  tower: BASE + "tower_front.jpg",
  floorplan: BASE + "floorplan.jpg",
  living: BASE + "living.jpg",
  kitchen: BASE + "kitchen.jpg",
  bedroom: BASE + "bedroom.jpg",
  bathroom: BASE + "bathroom.jpg",
};
export const PANO = {
  living: BASE + "pano_living.jpg",
  kitchen: BASE + "pano_kitchen.jpg",
  bedroom: BASE + "pano_bedroom.jpg",
  bathroom: BASE + "pano_bathroom.jpg",
};

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3EzKNkjqd6LGMpe18XBPyDRA4sm/";

export const VIEWS: TourView[] = [
  { id: 0, name: "Aerial Sweep", tab: "outside", caption: "“Two towers, one address, every direction worth looking.”", color: "#0f2d4a", poster: IMG.building, video: CDN + "hf_20261122_231455_0a82b449-1e2f-4dbb-be70-9f2edfc12a3d.mp4" },
  { id: 1, name: "Waterfront Promenade", tab: "outside", caption: "“Where the city meets the water, you’re already home.”", color: "#14364f", video: CDN + "hf_20261122_231455_ebf1c43d-76c6-4ad2-a07c-9649a3894dd4.mp4" },
  { id: 2, name: "Lobby & Arrival", tab: "inside", caption: "“First impressions that never wear off.”", color: "#302a24", video: CDN + "hf_20261122_231455_8d27a424-2452-410c-be1b-f558964228b8.mp4" },
  { id: 3, name: "Living Room", tab: "inside", caption: "“Every wall that could be glass, is.”", color: "#2a2420", poster: IMG.living, video: CDN + "hf_20261122_231455_477f01a4-fd53-41f8-af55-0c2ce622e8e0.mp4" },
  { id: 4, name: "Rooftop Pool", tab: "outside", caption: "“Swim at the edge of the sky.”", color: "#1e3f5e", video: CDN + "hf_20261122_231455_9744154c-5263-4202-bbe3-facd079ee1e7.mp4" },
];

export const FACTS = [
  "Starting from $1.2M — 22% below comparable waterfront towers",
  "Completion Q4 2026 — structure topped out",
  "Toggle floor level to see your actual view",
];

export type TourType = { id: string; name: string; description: string; durationMins: number };
export type Agent = { id: string; name: string; bio: string };

export const TOUR_TYPES: TourType[] = [
  { id: "walkthrough", name: "Private Walkthrough", description: "Model residence, lobby and arrival with a sales advisor.", durationMins: 60 },
  { id: "amenities", name: "Rooftop & Amenities", description: "Pool deck, lounges, fitness and the waterfront promenade.", durationMins: 30 },
  { id: "virtual", name: "Virtual Tour", description: "A live video walkthrough from wherever you are.", durationMins: 30 },
];

export const AGENTS: Agent[] = [
  { id: "a1", name: "Aarav Mehta", bio: "Senior advisor · penthouses & sky homes" },
  { id: "a2", name: "Sofia Laurent", bio: "Waterfront residences · first-time buyers" },
  { id: "a3", name: "Daniel Okafor", bio: "Investment units · overseas buyers" },
];

export type MockTour = {
  id: string;
  tourTypeId: string;
  agentId: string;
  startISO: string;
  endISO: string;
  name: string;
  phone: string;
};

const KEY = "kt_mock_tours";

export function loadTours(): MockTour[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveTour(t: Omit<MockTour, "id">): MockTour {
  const tour = { ...t, id: crypto.randomUUID() };
  window.localStorage.setItem(KEY, JSON.stringify([...loadTours(), tour]));
  return tour;
}

/** Busy ranges for an agent on a given day (mock "get_booked_slots"). */
export function bookedFor(agentId: string, day: Date) {
  return loadTours()
    .filter((t) => t.agentId === agentId && new Date(t.startISO).toDateString() === day.toDateString())
    .map((t) => ({ start: new Date(t.startISO).getTime(), end: new Date(t.endISO).getTime() }));
}

export function generateSlots(day: Date, durationMin: number, agentId: string): Date[] {
  const busy = bookedFor(agentId, day);
  const ms = durationMin * 60_000;
  const slots: Date[] = [];
  for (let h = 10; h < 18; h++) {
    for (let m = 0; m < 60; m += 30) {
      const s = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (s <= new Date()) continue;
      const a = s.getTime();
      if (a + ms > new Date(day.getFullYear(), day.getMonth(), day.getDate(), 18).getTime()) continue;
      if (!busy.some((r) => a < r.end && a + ms > r.start)) slots.push(s);
    }
  }
  return slots;
}

// ── Dummy content for the header sections (Residences / Amenities / Location / Gallery) ──
export const AMENITIES = [
  { name: "Rooftop Infinity Pool", note: "Heated year-round, 42 floors up" },
  { name: "Residents’ Lounge", note: "Library, cocktail bar and screening room" },
  { name: "Fitness & Spa", note: "Technogym studio, sauna and cold plunge" },
  { name: "Concierge 24/7", note: "Valet, deliveries and private bookings" },
  { name: "Waterfront Promenade", note: "Landscaped walk with cafés and docks" },
  { name: "Secure Parking", note: "Two EV-ready spaces per residence" },
];

export const LOCATION = [
  { place: "Central Business District", time: "6 min" },
  { place: "International Airport", time: "22 min" },
  { place: "Marina & Yacht Club", time: "3 min walk" },
  { place: "Metro Station", time: "5 min walk" },
  { place: "Top-rated Schools", time: "10 min" },
  { place: "Waterfront Dining", time: "2 min walk" },
];

export const GALLERY = [
  { name: "The Tower at Dusk", img: IMG.building },
  { name: "Living Room", img: IMG.living },
  { name: "Chef’s Kitchen", img: IMG.kitchen },
  { name: "Master Bedroom", img: IMG.bedroom },
  { name: "Master Bathroom", img: IMG.bathroom },
  { name: "Katkoor Towers by Night", img: IMG.tower },
];

// ── Residences: floor selector → floor plan → room panoramas ──
export type RoomKey = "living" | "kitchen" | "bedroom" | "bathroom";
export const ROOMS: { key: RoomKey; name: string }[] = [
  { key: "living", name: "Living Room" },
  { key: "kitchen", name: "Chef’s Kitchen" },
  { key: "bedroom", name: "Master Bedroom" },
  { key: "bathroom", name: "Master Bathroom" },
];

// The tower render shows 27 floors: a taller penthouse band on top and 26 regular floors below.
export const TOTAL_FLOORS = 27;

export function floorInfo(n: number) {
  const penthouse = n >= 25;
  const premium = n >= 17;
  const type = penthouse ? "The Penthouse" : premium ? "Premium Residence" : "Residence";
  const blurb = penthouse
    ? "An exclusive penthouse with wrap-around terraces, double-height ceilings and unobstructed panoramic views across the city skyline."
    : premium
      ? "A premium elevated residence with floor-to-ceiling windows, designer finishes and sweeping views from every room."
      : "A meticulously designed residence with open-plan living, premium materials and generous proportions throughout.";
  return {
    n,
    type,
    blurb,
    planTitle: penthouse ? "Penthouse Floor Plan" : "Residence Floor Plan",
    sqft: penthouse ? "3,600" : premium ? "2,800" : "2,400",
    beds: penthouse ? 4 : 3,
  };
}

export function clampFloor(raw: string | number): number {
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) ? Math.min(TOTAL_FLOORS, Math.max(1, n)) : 15;
}

// Clickable regions on floorplan.jpg, in that image's own 2000×1125 pixel space.
// Polygons follow the isometric walls; `label` is where the pulsing marker sits.
export const FP_SIZE = { w: 2000, h: 1125 };
export const FP_HOTSPOTS: Record<RoomKey, { polys: string[]; label: { x: number; y: number } }> = {
  bathroom: {
    polys: ["995,215 1150,95 1245,185 1245,390 1170,395 1085,375 1000,335"],
    label: { x: 1125, y: 285 },
  },
  bedroom: {
    polys: ["1255,200 1370,255 1600,410 1590,565 1430,600 1330,520 1260,490"],
    label: { x: 1450, y: 440 },
  },
  kitchen: {
    polys: [
      "835,265 1000,235 1100,405 1100,490 1040,585 940,590 870,470",
      "735,500 850,490 890,570 880,640 780,600",
    ],
    label: { x: 965, y: 430 },
  },
  living: {
    polys: ["1040,545 1170,495 1300,500 1345,600 1330,705 1200,760 1060,720 985,650"],
    label: { x: 1185, y: 640 },
  },
};
