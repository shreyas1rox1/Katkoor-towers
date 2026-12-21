// DATA LAYER — Supabase-backed.
// Exported shapes are kept stable so page components stay unchanged.

import { supabase } from "@/lib/supabase";

// ── Project ID (single-tenant for now, multi-tenant later) ──
const PROJECT_ID = "a1b1c1d1-e1f1-4a1b-8c1d-1e1f1a1b1c1d";

// ── Static assets (images & panoramas, still local) ──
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

// ── Video tour views (kept local — these are CDN links, not DB rows) ──
export type TourView = {
  id: number;
  name: string;
  tab: "outside" | "inside";
  caption: string;
  color: string;
  video: string;
  poster?: string;
};

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3EzKNkjqd6LGMpe18XBPyDRA4sm/";

export const VIEWS: TourView[] = [
  { id: 0, name: "Aerial Sweep", tab: "outside", caption: "\u201CTwo towers, one address, every direction worth looking.\u201D", color: "#0f2d4a", poster: IMG.building, video: CDN + "hf_20261122_231455_0a82b449-1e2f-4dbb-be70-9f2edfc12a3d.mp4" },
  { id: 1, name: "Waterfront Promenade", tab: "outside", caption: "\u201CWhere the city meets the water, you\u2019re already home.\u201D", color: "#14364f", video: CDN + "hf_20261122_231455_ebf1c43d-76c6-4ad2-a07c-9649a3894dd4.mp4" },
  { id: 2, name: "Lobby & Arrival", tab: "inside", caption: "\u201CFirst impressions that never wear off.\u201D", color: "#302a24", video: CDN + "hf_20261122_231455_8d27a424-2452-410c-be1b-f558964228b8.mp4" },
  { id: 3, name: "Living Room", tab: "inside", caption: "\u201CEvery wall that could be glass, is.\u201D", color: "#2a2420", poster: IMG.living, video: CDN + "hf_20261122_231455_477f01a4-fd53-41f8-af55-0c2ce622e8e0.mp4" },
  { id: 4, name: "Rooftop Pool", tab: "outside", caption: "\u201CSwim at the edge of the sky.\u201D", color: "#1e3f5e", video: CDN + "hf_20261122_231455_9744154c-5263-4202-bbe3-facd079ee1e7.mp4" },
];

export const FACTS = [
  "Starting from $1.2M \u2014 22% below comparable waterfront towers",
  "Completion Q4 2026 \u2014 structure topped out",
  "Toggle floor level to see your actual view",
];

// ── Types (match DB schema) ──
export type TourType = { id: string; name: string; description: string; durationMins: number };
export type Agent = { id: string; name: string; bio: string; speciality?: string };

// ── Supabase fetchers ──

/** Fetch tour types for the current project. */
export async function fetchTourTypes(): Promise<TourType[]> {
  const { data, error } = await supabase
    .from("tour_types")
    .select("id, name, description, duration_mins")
    .eq("project_id", PROJECT_ID)
    .eq("is_active", true)
    .order("duration_mins", { ascending: false });

  if (error) { console.error("fetchTourTypes", error); return []; }
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description ?? "",
    durationMins: r.duration_mins,
  }));
}

/** Fetch sales agents for the current project. */
export async function fetchAgents(): Promise<Agent[]> {
  const { data, error } = await supabase
    .from("agents")
    .select("id, name, bio, speciality")
    .eq("project_id", PROJECT_ID)
    .eq("is_active", true)
    .order("name");

  if (error) { console.error("fetchAgents", error); return []; }
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    bio: r.bio ?? "",
    speciality: r.speciality ?? undefined,
  }));
}

// ── Backward-compat sync exports (used by pages that haven't migrated to async) ──
// These are populated once on first import, then updated via fetchAll().

export let TOUR_TYPES: TourType[] = [
  { id: "walkthrough", name: "Private Walkthrough", description: "Model residence, lobby and arrival with a sales advisor.", durationMins: 60 },
  { id: "amenities", name: "Rooftop & Amenities", description: "Pool deck, lounges, fitness and the waterfront promenade.", durationMins: 30 },
  { id: "virtual", name: "Virtual Tour", description: "A live video walkthrough from wherever you are.", durationMins: 30 },
];

export let AGENTS: Agent[] = [
  { id: "a1", name: "Aarav Mehta", bio: "Senior advisor \u00b7 penthouses & sky homes" },
  { id: "a2", name: "Sofia Laurent", bio: "Waterfront residences \u00b7 first-time buyers" },
  { id: "a3", name: "Daniel Okafor", bio: "Investment units \u00b7 overseas buyers" },
];

/** Fetches live data from Supabase and updates the sync exports. Call once on app load. */
export async function fetchAll() {
  const [types, agents] = await Promise.all([fetchTourTypes(), fetchAgents()]);
  if (types.length) TOUR_TYPES = types;
  if (agents.length) AGENTS = agents;
}

// ── Tour booking (now writes to Supabase) ──

export type MockTour = {
  id: string;
  tourTypeId: string;
  agentId: string;
  startISO: string;
  endISO: string;
  name: string;
  phone: string;
};

/** Book a tour — creates or finds the lead, then inserts a tour_booking. */
export async function saveTour(t: Omit<MockTour, "id">): Promise<MockTour | null> {
  // 1. Find or create lead by phone
  const nameParts = t.name.trim().split(/\s+/);
  const firstName = nameParts[0] ?? "";
  const lastName = nameParts.slice(1).join(" ") || null;

  let leadId: string;

  const { data: existing } = await supabase
    .from("leads")
    .select("id")
    .eq("project_id", PROJECT_ID)
    .eq("phone", t.phone)
    .limit(1)
    .maybeSingle();

  if (existing) {
    leadId = existing.id;
  } else {
    const { data: newLead, error: leadErr } = await supabase
      .from("leads")
      .insert({
        project_id: PROJECT_ID,
        first_name: firstName,
        last_name: lastName,
        phone: t.phone,
        source: "website",
      })
      .select("id")
      .single();

    if (leadErr || !newLead) { console.error("saveTour/lead", leadErr); return null; }
    leadId = newLead.id;
  }

  // 2. Insert tour booking
  const { data: booking, error: bookErr } = await supabase
    .from("tour_bookings")
    .insert({
      project_id: PROJECT_ID,
      lead_id: leadId,
      agent_id: t.agentId,
      tour_type_id: t.tourTypeId,
      booking_channel: "website",
      starts_at: t.startISO,
      ends_at: t.endISO,
    })
    .select("id")
    .single();

  if (bookErr || !booking) { console.error("saveTour/booking", bookErr); return null; }

  return { ...t, id: booking.id };
}

/** Get booked time ranges for an agent on a given day (for slot generation). */
export async function bookedFor(agentId: string, day: Date): Promise<{ start: number; end: number }[]> {
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate()).toISOString();
  const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59).toISOString();

  const { data, error } = await supabase
    .from("tour_bookings")
    .select("starts_at, ends_at")
    .eq("agent_id", agentId)
    .neq("status", "cancelled")
    .gte("starts_at", dayStart)
    .lte("starts_at", dayEnd);

  if (error) { console.error("bookedFor", error); return []; }
  return (data ?? []).map((r) => ({
    start: new Date(r.starts_at).getTime(),
    end: new Date(r.ends_at).getTime(),
  }));
}

/** Generate available time slots for an agent on a given day. */
export async function generateSlots(day: Date, durationMin: number, agentId: string): Promise<Date[]> {
  const busy = await bookedFor(agentId, day);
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

// ── Header section data (still local — these are static marketing content) ──
export const AMENITIES = [
  { name: "Rooftop Infinity Pool", note: "Heated year-round, 42 floors up" },
  { name: "Residents\u2019 Lounge", note: "Library, cocktail bar and screening room" },
  { name: "Fitness & Spa", note: "Technogym studio, sauna and cold plunge" },
  { name: "Concierge 24/7", note: "Valet, deliveries and private bookings" },
  { name: "Waterfront Promenade", note: "Landscaped walk with caf\u00e9s and docks" },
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
  { name: "Chef\u2019s Kitchen", img: IMG.kitchen },
  { name: "Master Bedroom", img: IMG.bedroom },
  { name: "Master Bathroom", img: IMG.bathroom },
  { name: "Katkoor Towers by Night", img: IMG.tower },
];

// ── Residences: floor selector → floor plan → room panoramas ──
export type RoomKey = "living" | "kitchen" | "bedroom" | "bathroom";
export const ROOMS: { key: RoomKey; name: string }[] = [
  { key: "living", name: "Living Room" },
  { key: "kitchen", name: "Chef\u2019s Kitchen" },
  { key: "bedroom", name: "Master Bedroom" },
  { key: "bathroom", name: "Master Bathroom" },
];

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
