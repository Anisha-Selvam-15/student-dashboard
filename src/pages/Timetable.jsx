import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { subscribeToTimetableData } from "../services/timetableService";

const DAYS = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"];

const DEFAULT_SUBJECTS = [
  { name: "Applied Cryptography",  short: "AC", code: "CS401", credits: 4, staff: "Dr. Smith" },
  { name: "Data Structures",       short: "DS", code: "CS302", credits: 4, staff: "Prof. Kumar" },
  { name: "Operating Systems",     short: "OS", code: "CS303", credits: 3, staff: "Dr. Patel" },
  { name: "Computer Networks",     short: "CN", code: "CS404", credits: 3, staff: "Prof. Raj" },
  { name: "Software Engineering",  short: "SE", code: "CS405", credits: 3, staff: "Dr. Meera" },
];

const DEFAULT_PERIODS = [
  { label: "1st Hour", start: "08:15", end: "09:15", isBreak: false },
  { label: "2nd Hour", start: "09:15", end: "10:15", isBreak: false },
  { label: "Break",    start: "10:15", end: "10:45", isBreak: true  },
  { label: "3rd Hour", start: "10:45", end: "11:45", isBreak: false },
  { label: "4th Hour", start: "11:45", end: "12:45", isBreak: false },
  { label: "Lunch",    start: "12:45", end: "13:45", isBreak: true  },
  { label: "5th Hour", start: "13:45", end: "14:45", isBreak: false },
];

const SUBJ_COLORS = ["#6366f1","#f59e0b","#10b981","#0ea5e9","#f43f5e","#8b5cf6","#ec4899","#14b8a6"];

function Timetable() {
  const navigate = useNavigate();
  const [tab,      setTab]      = useState("regular");
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);
  const [periods,  setPeriods]  = useState(DEFAULT_PERIODS);
  const [regular,  setRegular]  = useState({});
  const [cia,      setCia]      = useState([]);
  const [semester, setSemester] = useState([]);
  const [currentSem, setCurrentSem] = useState("");

  useEffect(() => {
    const unsubscribers = [
      subscribeToTimetableData("timetableSubjects", d => setSubjects(Array.isArray(d) && d.length ? d : DEFAULT_SUBJECTS)),
      subscribeToTimetableData("timetablePeriods", d => setPeriods(Array.isArray(d) && d.length ? d : DEFAULT_PERIODS)),
      subscribeToTimetableData("regularTimetable", d => setRegular(d && !Array.isArray(d) ? d : {})),
      subscribeToTimetableData("ciaTimetable", d => setCia(Array.isArray(d) ? d : [])),
      subscribeToTimetableData("semesterTimetable", d => setSemester(Array.isArray(d) ? d : [])),
      subscribeToTimetableData("currentSem", d => { if (d && typeof d === "string") setCurrentSem(d); }),
    ];
    return () => unsubscribers.forEach(fn => fn());
  }, []);

  const FIXED = { "Tutor Ward Meeting": "TWM", "Library": "Lib" };
  const getColor  = (name) => FIXED[name] ? "#64748b" : SUBJ_COLORS[subjects.findIndex(s => s.name === name) % SUBJ_COLORS.length] || "#6366f1";
  const getShort  = (name) => FIXED[name] || subjects.find(s => s.name === name)?.short || name;
  const fmtTime   = (t) => { if (!t) return ""; const [h, m] = t.split(":"); const hr = +h; return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? "PM" : "AM"}`; };

  const filledCells = DAYS.reduce((acc, d) => acc + Object.keys(regular[d] || {}).length, 0);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Navbar */}
      <div style={{ background: "linear-gradient(135deg,#1e293b,#0f172a)", padding: "0 32px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>📅</div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "15px" }}>Timetable</div>
            <div style={{ color: "#94a3b8", fontSize: "11px" }}>View only</div>
          </div>
        </div>
        <button onClick={() => navigate("/dashboard")} style={{ padding: "8px 18px", background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
          ← Back
        </button>
      </div>

      {/* Tabs */}
      <div style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "0 32px", display: "flex" }}>
        {[
          ["regular",  "📋 Weekly Schedule", "#6366f1"],
          ["cia",      "📝 CIA Exams",        "#f59e0b"],
          ["semester", "🎓 Semester Exams",   "#10b981"],
        ].map(([key, label, color]) => (
          <button key={key} onClick={() => setTab(key)} style={{ padding: "14px 22px", border: "none", background: "none", cursor: "pointer", fontWeight: 700, fontSize: "14px", color: tab === key ? color : "#64748b", borderBottom: tab === key ? `3px solid ${color}` : "3px solid transparent" }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: "24px 32px", maxWidth: "1100px", margin: "0 auto" }}>

        {/* ── WEEKLY SCHEDULE ── */}
        {tab === "regular" && (
          <>
            {filledCells === 0 ? (
              <div style={{ background: "white", borderRadius: "18px", padding: "50px", textAlign: "center", color: "#94a3b8", boxShadow: "0 4px 14px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>📭</div>
                <h3 style={{ margin: "0 0 8px", color: "#64748b" }}>Timetable Not Published Yet</h3>
                <p style={{ margin: 0, fontSize: "14px" }}>The admin hasn't set the weekly timetable yet.</p>
              </div>
            ) : (
              <>
                {currentSem && (
                  <div style={{ textAlign: "center", marginBottom: "12px" }}>
                    <span style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "white", fontWeight: 800, fontSize: "16px", padding: "8px 32px", borderRadius: "20px", display: "inline-block" }}>📅 {currentSem} Timetable</span>
                  </div>
                )}
                <div style={{ background: "white", borderRadius: "18px", overflow: "auto", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginBottom: "16px" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "680px" }}>
                    <thead>
                      <tr>
                        <th style={{ ...th, background: "#1e293b", color: "white", width: "100px", textAlign: "center" }}>Day</th>
                        {periods.map(period => {
                          const isLunch = period.label.toLowerCase().includes("lunch");
                          const isBreakCol = period.isBreak;
                          return (
                            <th key={period.label} style={{ ...th, background: isBreakCol ? (isLunch ? "#92400e" : "#166534") : "linear-gradient(135deg,#1e293b,#334155)", color: "white", textAlign: "center", minWidth: "80px" }}>
                              <div>{period.label}</div>
                              <div style={{ fontSize: "10px", fontWeight: 400, opacity: 0.8, marginTop: "2px" }}>{fmtTime(period.start)}–{fmtTime(period.end)}</div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {DAYS.map(day => (
                        <tr key={day} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "8px 12px", background: "#f8fafc", textAlign: "center", borderRight: "1px solid #e2e8f0", fontWeight: 700, color: "#4f46e5", fontSize: "13px" }}>{day}</td>
                          {periods.map(period => {
                            if (period.isBreak) {
                              const isLunch = period.label.toLowerCase().includes("lunch");
                              const word = isLunch ? "LUNCH" : "BREAK";
                              const letter = word[DAYS.indexOf(day) % word.length];
                              return (
                                <td key={period.label} style={{ padding: "4px", border: "1px solid #f1f5f9", background: isLunch ? "#fffbeb" : "#f0fdf4", textAlign: "center" }}>
                                  <span style={{ fontSize: "13px", fontWeight: 800, color: isLunch ? "#b45309" : "#16a34a" }}>{letter}</span>
                                </td>
                              );
                            }
                            const subj = regular[day]?.[period.label] || "";
                            return (
                              <td key={period.label} style={{ padding: "6px", border: "1px solid #f1f5f9" }}>
                                <div style={{
                                  minHeight: "52px", borderRadius: "10px", display: "flex",
                                  alignItems: "center", justifyContent: "center", padding: "8px",
                                  background: subj ? `${getColor(subj)}15` : "#f8fafc",
                                  border: subj ? `1.5px solid ${getColor(subj)}33` : "1px solid #f1f5f9",
                                }}>
                                  {subj
                                    ? <span style={{ fontWeight: 800, fontSize: "14px", color: getColor(subj) }}>{getShort(subj)}</span>
                                    : <span style={{ color: "#d1d5db", fontSize: "11px" }}>—</span>
                                  }
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Legend */}
                <div style={{ background: "white", borderRadius: "14px", padding: "14px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b", marginRight: "4px" }}>Subjects:</span>
                  {subjects.map((s, i) => (
                    <span key={s.name} style={{ background: `${SUBJ_COLORS[i % SUBJ_COLORS.length]}15`, color: SUBJ_COLORS[i % SUBJ_COLORS.length], border: `1.5px solid ${SUBJ_COLORS[i % SUBJ_COLORS.length]}33`, padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 600 }}>
                      <strong>{s.short}</strong> — {s.name}{s.code ? ` (${s.code})` : ""}{s.credits ? ` · ${s.credits}cr` : ""}{s.staff ? ` · 👤 ${s.staff}` : ""}
                    </span>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* ── CIA / SEMESTER EXAMS ── */}
        {(tab === "cia" || tab === "semester") && (() => {
          const list   = tab === "cia" ? cia : semester;
          const sorted = [...list].sort((a, b) => new Date(a.date) - new Date(b.date));
          return sorted.length === 0 ? (
            <div style={{ background: "white", borderRadius: "18px", padding: "50px", textAlign: "center", color: "#94a3b8", boxShadow: "0 4px 14px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>📭</div>
              <h3 style={{ margin: "0 0 8px", color: "#64748b" }}>No Exam Schedule Yet</h3>
              <p style={{ margin: 0, fontSize: "14px" }}>The admin hasn't published the {tab === "cia" ? "CIA" : "Semester"} exam schedule yet.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "14px" }}>
              {sorted.map((e, i) => {
                const c        = getColor(e.subject);
                const examDate = new Date(e.date);
                const isPast   = examDate < new Date();
                return (
                  <div key={i} style={{ background: "white", borderRadius: "16px", padding: "20px 24px", boxShadow: "0 3px 12px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: "20px", border: `1.5px solid ${c}22`, opacity: isPast ? 0.65 : 1 }}>
                    <div style={{ background: `${c}15`, border: `2px solid ${c}33`, borderRadius: "14px", padding: "12px 16px", textAlign: "center", minWidth: "68px", flexShrink: 0 }}>
                      <div style={{ fontSize: "22px", fontWeight: 900, color: c, lineHeight: 1 }}>{examDate.getDate()}</div>
                      <div style={{ fontSize: "11px", color: c, fontWeight: 700, textTransform: "uppercase" }}>{examDate.toLocaleString("en-IN", { month: "short" })}</div>
                      <div style={{ fontSize: "10px", color: "#94a3b8", marginTop: "2px" }}>{examDate.toLocaleString("en-IN", { weekday: "short" })}</div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, color: "#1e293b", fontSize: "17px", marginBottom: "6px" }}>{e.subject}</div>
                      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", fontSize: "13px", color: "#64748b" }}>
                        <span>🕐 {e.startTime} – {e.endTime}</span>
                        {e.hall && <span>🏛️ {e.hall}</span>}
                      </div>
                    </div>
                    <span style={{ background: isPast ? "#f1f5f9" : `${c}15`, color: isPast ? "#94a3b8" : c, padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: 700, flexShrink: 0 }}>
                      {isPast ? "Completed" : "Upcoming"}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

const th = { padding: "12px 10px", fontWeight: 600, fontSize: "13px", border: "1px solid #334155" };

export default Timetable;
