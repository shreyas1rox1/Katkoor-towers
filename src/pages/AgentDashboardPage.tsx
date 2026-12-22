import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import "@/towers.css";

const PROJECT_ID = "a1b1c1d1-e1f1-4a1b-8c1d-1e1f1a1b1c1d";

type AgentOption = { id: string; name: string; speciality: string | null };

type BookingRow = {
  id: string;
  status: string;
  starts_at: string;
  created_at: string;
  checked_in_at: string | null;
  leads: { first_name: string; last_name: string | null; phone: string; email: string | null } | null;
  tour_types: { name: string } | null;
};

export function AgentDashboardPage() {
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  /* Load agent list */
  useEffect(() => {
    supabase
      .from("agents")
      .select("id, name, speciality")
      .eq("project_id", PROJECT_ID)
      .eq("is_active", true)
      .order("name")
      .then(({ data }) => {
        if (data) setAgents(data);
      });
  }, []);

  /* Load bookings for selected agent */
  const loadBookings = useCallback(async () => {
    if (!selectedAgent) return;
    setLoading(true);

    const now = new Date().toISOString();

    let query = supabase
      .from("tour_bookings")
      .select("*,leads(*),tour_types(*)")
      .eq("agent_id", selectedAgent);

    if (tab === "upcoming") {
      query = query.gte("starts_at", now).order("starts_at", { ascending: true });
    } else {
      query = query.lt("starts_at", now).order("starts_at", { ascending: false }).limit(50);
    }

    const { data } = await query;
    setBookings((data ?? []) as BookingRow[]);
    setLoading(false);
  }, [selectedAgent, tab]);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  /* Status update */
  const updateStatus = async (bookingId: string, newStatus: string, checkedIn: boolean = false) => {
    setUpdating(bookingId);
    const update: Record<string, unknown> = { status: newStatus };
    if (checkedIn) update.checked_in_at = new Date().toISOString();
    await supabase.from("tour_bookings").update(update).eq("id", bookingId);
    await loadBookings();
    setUpdating(null);
  };

  /* Stats */
  const totalUpcoming = bookings.filter((b) => b.status === "confirmed" || b.status === "pending").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const noShowCount = bookings.filter((b) => b.status === "no_show").length;

  /* Helpers */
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
    padding: "5px 10px", fontSize: 11, fontFamily: "inherit", letterSpacing: ".04em",
    border: `1px solid ${color}`, borderRadius: 6, background: "transparent",
    color, cursor: "pointer", whiteSpace: "nowrap",
  });

  const selectedAgentName = agents.find((a) => a.id === selectedAgent)?.name;

  return (
    <div className="kt kt-scroll" style={{ background: "var(--navy)" }}>
      <header className="kt-header" style={{ position: "sticky" }}>
        <Link to="/" className="kt-logo">Katkoor Towers</Link>
        <nav className="kt-nav">
          <Link to="/" style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(245,241,236,.6)" }}>Tour</Link>
          <Link to="/owner" style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(245,241,236,.6)" }}>Owner</Link>
          <Link to="/agent" style={{ fontSize: 13, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--brass)" }}>Agent</Link>
          <Link to="/book" className="kt-btn">Book Tour</Link>
        </nav>
      </header>

      <main style={{ padding: "96px 40px 60px", maxWidth: 1000, margin: "0 auto" }}>
        <div style={{ fontSize: 11, letterSpacing: ".2em", textTransform: "uppercase", color: "var(--brass)", marginBottom: 6 }}>Agent</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, margin: "0 0 32px" }}>My Tours</h1>

        {/* Agent selector */}
        <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "24px", marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(245,241,236,.4)", marginBottom: 12 }}>Select Your Profile</div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {agents.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelectedAgent(a.id)}
                style={{
                  padding: "12px 20px",
                  borderRadius: 10,
                  border: selectedAgent === a.id ? "1px solid var(--brass)" : "1px solid var(--glass-border)",
                  background: selectedAgent === a.id ? "rgba(201,169,110,.12)" : "transparent",
                  color: selectedAgent === a.id ? "var(--brass)" : "var(--warm-white)",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: 14,
                  textAlign: "left",
                }}
              >
                <div style={{ fontWeight: 500 }}>{a.name}</div>
                {a.speciality && <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>{a.speciality}</div>}
              </button>
            ))}
          </div>
        </div>

        {selectedAgent && (
          <>
            {/* Quick stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
              <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "22px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(245,241,236,.4)", marginBottom: 8 }}>
                  {tab === "upcoming" ? "Upcoming" : "Total"}
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, color: "#C9A96E" }}>{tab === "upcoming" ? totalUpcoming : bookings.length}</div>
              </div>
              <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "22px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(245,241,236,.4)", marginBottom: 8 }}>Completed</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, color: "#4caf50" }}>{completedCount}</div>
              </div>
              <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 14, padding: "22px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "rgba(245,241,236,.4)", marginBottom: 8 }}>No-Shows</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 400, color: "#e53935" }}>{noShowCount}</div>
              </div>
            </div>

            {/* Tab selector */}
            <div style={{ display: "flex", gap: 0, border: "1px solid var(--glass-border)", borderRadius: 8, overflow: "hidden", marginBottom: 24, width: "fit-content" }}>
              {(["upcoming", "past"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} style={{
                  padding: "9px 24px", fontSize: 12, letterSpacing: ".06em", border: "none",
                  background: tab === t ? "rgba(201,169,110,.15)" : "transparent",
                  color: tab === t ? "var(--brass)" : "rgba(245,241,236,.45)",
                  cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase",
                }}>{t}</button>
              ))}
            </div>

            {/* Bookings table */}
            <div style={{ background: "var(--glass)", border: "1px solid var(--glass-border)", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ padding: "20px 24px 12px", fontFamily: "var(--font-display)", fontSize: 15 }}>
                {selectedAgentName ? `${selectedAgentName}'s Tours` : "Tours"}
              </div>
              {loading ? (
                <p style={{ padding: 32, textAlign: "center", color: "rgba(245,241,236,.4)" }}>Loading…</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, lineHeight: 1.5 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--glass-border)" }}>
                        {["Lead", "Phone", "Tour Type", "Date & Time", "Status", "Actions"].map((h) => (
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
                                  </>
                                )}
                                {b.status === "completed" && <span style={{ fontSize: 11, color: "#4caf50" }}>✓ Done</span>}
                                {b.status === "no_show" && <span style={{ fontSize: 11, color: "#e53935" }}>Missed</span>}
                                {b.status === "cancelled" && <span style={{ fontSize: 11, color: "#999" }}>Cancelled</span>}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {bookings.length === 0 && (
                        <tr><td colSpan={6} style={{ padding: 32, textAlign: "center", color: "rgba(245,241,236,.35)" }}>
                          {tab === "upcoming" ? "No upcoming tours." : "No past tours."}
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
