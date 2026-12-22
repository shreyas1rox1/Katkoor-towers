import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import "@/towers.css";

/* ── Types ── */
type BookingRow = {
  id: string;
  status: string;
  starts_at: string;
  created_at: string;
  checked_in_at: string | null;
  leads: { first_name: string; last_name: string | null; phone: string; email: string | null; source: string | null } | null;
  tour_types: { name: string } | null;
  agents: { name: string } | null;
};

type LeadRow = {
  id: string;
  first_name: string;
  last_name: string | null;
  phone: string;
  email: string | null;
  source: string | null;
  interest_level: string | null;
  created_at: string;
};

type Stats = {
  totalBookings: number;
  totalLeads: number;
  completed: number;
  pending: number;
  noShows: number;
  cancelled: number;
  conversionRate: number;
  tourBreakdown: Record<string, number>;
  agentBreakdown: Record<string, number>;
  sourceBreakdown: Record<string, number>;
};

/* ── Component ── */
export function OwnerDashboardPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<7 | 14 | 30>(7);
  const [updating, setUpdating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const now = new Date().toISOString();
    const until = new Date(Date.now() + range * 86400000).toISOString();
    const leadsSince = new Date(Date.now() - range * 86400000).toISOString();

    const [bRes, lRes] = await Promise.all([
      supabase
        .from("tour_bookings")
        .select("*,leads(*),tour_types(*),agents!tour_bookings_agent_id_fkey(*)")
        .gte("starts_at", now)
        .lte("starts_at", until)
        .order("starts_at", { ascending: true }),
      supabase
        .from("leads")
        .select("*")
        .gte("created_at", leadsSince)
        .order("created_at", { ascending: false }),
    ]);

    const b = (bRes.data ?? []) as BookingRow[];
    const l = (lRes.data ?? []) as LeadRow[];

    setBookings(b);
    setLeads(l);

    const tourBreakdown: Record<string, number> = {};
    const agentBreakdown: Record<string, number> = {};
    const sourceBreakdown: Record<string, number> = {};

    b.forEach((r) => {
      const t = r.tour_types?.name ?? "Unknown";
      tourBreakdown[t] = (tourBreakdown[t] || 0) + 1;
      const a = r.agents?.name ?? "Unassigned";
      agentBreakdown[a] = (agentBreakdown[a] || 0) + 1;
    });

    l.forEach((r) => {
      const s = r.source ?? "direct";
      sourceBreakdown[s] = (sourceBreakdown[s] || 0) + 1;
    });

    const completed = b.filter((r) => r.status === "completed").length;
    const pending = b.filter((r) => r.status === "confirmed" || r.status === "pending").length;
    const noShows = b.filter((r) => r.status === "no_show").length;
    const cancelled = b.filter((r) => r.status === "cancelled").length;

    setStats({
      totalBookings: b.length,
      totalLeads: l.length,
      completed,
      pending,
      noShows,
      cancelled,
      conversionRate: l.length > 0 ? Math.round((b.length / l.length) * 100) : 0,
      tourBreakdown,
      agentBreakdown,
      sourceBreakdown,
    });

    setLoading(false);
  }, [range]);

  useEffect(() => { load(); }, [load]);

  /* ── Status update ── */
  const updateStatus = async (bookingId: string, newStatus: string, checkedIn: boolean = false) => {
    setUpdating(bookingId);
    const update: Record<string, unknown> = { status: newStatus };
    if (checkedIn) update.checked_in_at = new Date().toISOString();

    await supabase.from("tour_bookings").update(update).eq("id", bookingId);
    await load();
    setUpdating(null);
  };

  /* ── Helpers ── */
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const statusColor = (s: string) => {
    if (s === "completed") return "#4caf50";
    if (s === "confirmed" || s === "pending") return "#C9A96E";
    if (s === "no_show") return "#e53935";
    if (s === "cancelled") return "#999";
    return "#888";
  };

  const btnStyle = (color: string): React.CSSProperties => ({
    padding: "5px 10px",
    fontSize: 11,
    fontFamily: "inherit",
    letterSpacing: ".04em",
    border: `1px solid ${color}`,
    borderRadius: 6,
    background: "transparent",
    color,
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  return (
    <div className="kt kt-scroll" style={{ background: "var(--navy)" }}>
      <header className="kt-header" style={{ position: "sticky" }}>
        <Link to="/" className="kt-logo">Katkoor Towers</Link>
        <nav className="kt-nav">
          <Link to="/" style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(245,241,236,.6)" }}>Tour</Link>
          <Link to="/owner" style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--brass)" }}>Owner</Link>
          <Link to="/agent" style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(245,241,236,.6)" }}>Agent</Link>
          <Link to="/book" className="kt-btn">Book Tour</Link>
        </nav>
      </header>

      <main style={{ padding: "96px 40px 60px", maxWidth: 1200, margin: "0 auto" }}>
        {/* Title row */}
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 36 }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--brass)", marginBottom: 6 }}>Owner</div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, margin: 0 }}>Dashboard</h1>
          </div>
          <div style={{ display: "flex", gap: 0, border: "1px solid var(--glass-border)", borderRadius: 8, overflow: "hidden" }}>
            {([7, 14, 30] as const).map((d) => (
              <button key={d} onClick={() => setRange(d)} style={{
                padding: "9px 18px", fontSize: 12, letterSpacing: ".06em", border: "none",
                background: range === d ? "rgba(201,169,110,.15)" : "transparent",
                color: range === d ? "var(--brass)" : "rgba(245,241,236,.45)",
                cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase",
              }}>{d}d</button>
            ))}
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: "rgba(245,241,236,.4)", padding: 60 }}>Loading…</p>
        ) : stats ? (
          <>
            {/* KPI cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 16, marginBottom: 40 }}>
              <KPI label="Total Leads" value={stats.totalLeads} />
              <KPI label="Bookings" value={stats.totalBookings} />
              <KPI label="Conversion" value={`${stats.conversionRate}%`} />
              <KPI label="Completed" value={stats.completed} accent="#4caf50" />
              <KPI label="Pending" value={stats.pending} accent="#C9A96E" />
              <KPI label="No-Shows" value={stats.noShows} accent="#e53935" />
            </div>

            {/* Breakdown panels */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginBottom: 40 }}>
              <BreakdownCard title="By Tour Type" data={stats.tourBreakdown} />
              <BreakdownCard title="By Agent" data={stats.agentBreakdown} />
              <BreakdownCard title="By Lead Source" data={stats.sourceBreakdown} />
            </div>

            {/* Bookings table with actions */}
            <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ padding: "20px 24px 12px", fontFamily: "var(--font-display)", fontSize: 15 }}>Upcoming Tours</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, lineHeight: 1.5 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--glass-border)" }}>
                      {["Lead", "Phone", "Tour", "Agent", "Date", "Status", "Actions"].map((h) => (
                        <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontWeight: 500, fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "rgba(245,241,236,.4)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id} style={{ borderBottom: "1px solid rgba(201,169,110,.08)" }}>
                        <td style={{ padding: "12px 16px" }}>{b.leads ? `${b.leads.first_name}${b.leads.last_name ? " " + b.leads.last_name : ""}` : "—"}</td>
                        <td style={{ padding: "12px 16px", color: "rgba(245,241,236,.6)" }}>{b.leads?.phone ?? "—"}</td>
                        <td style={{ padding: "12px 16px" }}>{b.tour_types?.name ?? "—"}</td>
                        <td style={{ padding: "12px 16px" }}>{b.agents?.name ?? "—"}</td>
                        <td style={{ padding: "12px 16px", color: "rgba(245,241,236,.6)", whiteSpace: "nowrap" }}>{fmtDate(b.starts_at)} {fmtTime(b.starts_at)}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor(b.status) }} />
                            {b.status.replace("_", " ")}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {updating === b.id ? (
                            <span style={{ color: "rgba(245,241,236,.4)", fontSize: 11 }}>Updating…</span>
                          ) : (
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              {(b.status === "confirmed" || b.status === "pending") && (
                                <>
                                  <button style={btnStyle("#4caf50")} onClick={() => updateStatus(b.id, "completed", true)}>Check In</button>
                                  <button style={btnStyle("#e53935")} onClick={() => updateStatus(b.id, "no_show")}>No Show</button>
                                  <button style={btnStyle("#999")} onClick={() => updateStatus(b.id, "cancelled")}>Cancel</button>
                                </>
                              )}
                              {b.status === "completed" && (
                                <span style={{ fontSize: 11, color: "#4caf50" }}>✓ Done</span>
                              )}
                              {b.status === "no_show" && (
                                <button style={btnStyle("#C9A96E")} onClick={() => updateStatus(b.id, "confirmed")}>Restore</button>
                              )}
                              {b.status === "cancelled" && (
                                <button style={btnStyle("#C9A96E")} onClick={() => updateStatus(b.id, "confirmed")}>Rebook</button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {bookings.length === 0 && (
                      <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: "rgba(245,241,236,.35)" }}>No upcoming tours in this period.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent leads */}
            <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 16, overflow: "hidden", marginTop: 20 }}>
              <div style={{ padding: "20px 24px 12px", fontFamily: "var(--font-display)", fontSize: 15 }}>Recent Leads</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, lineHeight: 1.5 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--glass-border)" }}>
                      {["Name", "Phone", "Email", "Source", "Interest", "Date"].map((h) => (
                        <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontWeight: 500, fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "rgba(245,241,236,.4)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {leads.slice(0, 20).map((l) => (
                      <tr key={l.id} style={{ borderBottom: "1px solid rgba(201,169,110,.08)" }}>
                        <td style={{ padding: "12px 16px" }}>{l.first_name}{l.last_name ? " " + l.last_name : ""}</td>
                        <td style={{ padding: "12px 16px", color: "rgba(245,241,236,.6)" }}>{l.phone}</td>
                        <td style={{ padding: "12px 16px", color: "rgba(245,241,236,.6)" }}>{l.email ?? "—"}</td>
                        <td style={{ padding: "12px 16px" }}>{l.source ?? "direct"}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: l.interest_level === "hot" ? "#e53935" : l.interest_level === "warm" ? "#C9A96E" : "#4caf50" }} />
                            {l.interest_level ?? "new"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px", color: "rgba(245,241,236,.6)", whiteSpace: "nowrap" }}>{fmtDate(l.created_at)}</td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                      <tr><td colSpan={6} style={{ padding: 32, textAlign: "center", color: "rgba(245,241,236,.35)" }}>No leads in this period.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

/* ── Sub-components ── */
function KPI({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "22px 20px", textAlign: "center" }}>
      <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(245,241,236,.4)", marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, color: accent ?? "var(--warm-white)" }}>{value}</div>
    </div>
  );
}

function BreakdownCard({ title, data }: { title: string; data: Record<string, number> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const max = entries.length > 0 ? entries[0][1] : 1;
  return (
    <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "20px 24px" }}>
      <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(245,241,236,.4)", marginBottom: 16 }}>{title}</div>
      {entries.length === 0 ? (
        <div style={{ color: "rgba(245,241,236,.25)", fontSize: 13 }}>No data</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {entries.map(([k, v]) => (
            <div key={k}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span>{k}</span><span style={{ color: "var(--brass)" }}>{v}</span>
              </div>
              <div style={{ height: 4, borderRadius: 2, background: "rgba(245,241,236,.06)" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "var(--brass)", width: `${(v / max) * 100}%`, transition: "width .4s" }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
