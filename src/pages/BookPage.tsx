import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { AGENTS, TOUR_TYPES, generateSlots, saveTour, type Agent, type TourType } from "@/data";
import { TowersHeader } from "@/TowersHeader";
import "@/towers.css";

const STEPS = ["Tour", "Advisor & Time", "Confirm"];

export function BookPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [type, setType] = useState<TourType | null>(null);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  // Re-read slots after a booking so a taken slot disappears (mock availability).
  const [version, setVersion] = useState(0);

  const dates = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i + 1)), []);
  const slots = useMemo(
    () => (type && agent && date ? generateSlots(date, type.durationMins, agent.id) : []),
    [type, agent, date, version],
  );
  useEffect(() => setSlot(null), [agent, date, type]);

  const confirm = () => {
    if (!type || !agent || !slot) return;
    saveTour({
      tourTypeId: type.id,
      agentId: agent.id,
      startISO: slot.toISOString(),
      endISO: new Date(slot.getTime() + type.durationMins * 60_000).toISOString(),
      name,
      phone,
    });
    setVersion((v) => v + 1);
    setStep(4);
  };

  const reset = () => {
    setStep(1); setType(null); setAgent(null); setDate(null); setSlot(null);
  };

  return (
    <div className="kt kt-scroll">
      <TowersHeader />
      <div className="kt-page">
        {step < 4 && (
          <div className="kt-steps">
            {STEPS.map((s, i) => (
              <span key={s} style={{ display: "contents" }}>
                <span className={step === i + 1 ? "on" : ""}>{i + 1}. {s}</span>
                {i < STEPS.length - 1 && <span className="bar" />}
              </span>
            ))}
          </div>
        )}

        {step === 1 && (
          <>
            <h1>Choose Your Tour</h1>
            <p className="kt-sub">How would you like to experience Katkoor Towers?</p>
            <div className="kt-grid">
              {TOUR_TYPES.map((t) => (
                <button key={t.id} className={"kt-card" + (type?.id === t.id ? " sel" : "")} onClick={() => { setType(t); setStep(2); }}>
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                  <div className="meta">{t.durationMins} min</div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && type && (
          <>
            <button className="kt-back" onClick={() => setStep(1)}>← Back</button>
            <h1 style={{ marginTop: 14 }}>Pick Your Advisor</h1>
            <p className="kt-sub">Then choose a date and an available time.</p>
            <div className="kt-grid">
              {AGENTS.map((a) => (
                <button key={a.id} className={"kt-card" + (agent?.id === a.id ? " sel" : "")} onClick={() => setAgent(a)}>
                  <h3>{a.name}</h3>
                  <p>{a.bio}</p>
                </button>
              ))}
            </div>

            {agent && (
              <>
                <h2 className="kt-h3">Choose a Date</h2>
                <div className="kt-dates">
                  {dates.map((d) => (
                    <button key={d.toISOString()} className={"kt-chip" + (date?.toDateString() === d.toDateString() ? " sel" : "")} onClick={() => setDate(d)}>
                      <small>{format(d, "EEE")}</small><b>{format(d, "d")}</b><small>{format(d, "MMM")}</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            {agent && date && (
              <>
                <h2 className="kt-h3">Available Times</h2>
                {slots.length === 0 ? (
                  <p className="kt-sub">No availability this day. Try another date.</p>
                ) : (
                  <div className="kt-slots">
                    {slots.map((s) => (
                      <button key={s.toISOString()} className={"kt-chip" + (slot?.getTime() === s.getTime() ? " sel" : "")} onClick={() => setSlot(s)}>
                        {format(s, "h:mm a")}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            <div className="kt-actions">
              <span />
              <button className="kt-btn solid" disabled={!slot} onClick={() => setStep(3)}>Continue</button>
            </div>
          </>
        )}

        {step === 3 && type && agent && slot && (
          <>
            <button className="kt-back" onClick={() => setStep(2)}>← Back</button>
            <h1 style={{ marginTop: 14 }}>Confirm Your Tour</h1>
            <p className="kt-sub">Check the details and tell us how to reach you.</p>
            <div className="kt-summary">
              <div className="kt-row"><span>Tour</span><span>{type.name} · {type.durationMins} min</span></div>
              <div className="kt-row"><span>Advisor</span><span>{agent.name}</span></div>
              <div className="kt-row"><span>Date</span><span>{format(slot, "EEEE, MMMM d, yyyy")}</span></div>
              <div className="kt-row" style={{ borderBottom: 0 }}><span>Time</span><span>{format(slot, "h:mm a")}</span></div>
              <label className="kt-field">Full name
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={80} />
              </label>
              <label className="kt-field">Phone
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Your phone number" maxLength={20} />
              </label>
            </div>
            <button className="kt-btn solid" style={{ width: "100%" }} disabled={name.trim().length < 2 || phone.trim().length < 6} onClick={confirm}>
              Confirm Private Tour
            </button>
          </>
        )}

        {step === 4 && type && agent && slot && (
          <div className="kt-done">
            <h1>Your tour is booked</h1>
            <p className="kt-sub">
              {agent.name} will meet you on {format(slot, "EEEE, MMMM d")} at {format(slot, "h:mm a")} for the {type.name}.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button className="kt-btn" onClick={reset}>Book Another</button>
              <Link to="/" className="kt-btn solid">Back to Tour</Link>
            </div>
          </div>
        )}

        <p className="kt-note">Preview only — bookings are saved in this browser, not a database.</p>
      </div>
    </div>
  );
}
