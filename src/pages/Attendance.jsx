import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { subscribeToAttendance } from "../services/attendanceService";
import { getTimetableData } from "../services/timetableService";

const DEFAULT_PERIODS = [
  { label: "1st Hour", start: "08:15", end: "09:15" },
  { label: "2nd Hour", start: "09:15", end: "10:15" },
  { label: "3rd Hour", start: "10:45", end: "11:45" },
  { label: "4th Hour", start: "11:45", end: "12:45" },
  { label: "5th Hour", start: "13:45", end: "14:45" },
];

function Attendance() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
  const reg = (currentUser.registerNumber || currentUser.registerNo || "").toUpperCase();

  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    getTimetableData("timetableSubjects").then(result => {
      if (result.success && result.data) {
        setSubjects(Array.isArray(result.data) ? result.data.map(s => s.name) : []);
      }
    });
    
    const unsubscribe = subscribeToAttendance((data) => {
      setSessions(Array.isArray(data) ? data : []);
    });
    
    return () => unsubscribe();
  }, []);

  const getStats = (subj) => {
    const sub = sessions.filter(s => s.subject === subj);
    const total   = sub.length;
    const absent  = sub.filter(s => s.absentees.includes(reg)).length;
    const attended = total - absent;
    const pct     = total > 0 ? ((attended / total) * 100).toFixed(1) : null;
    return { total, absent, attended, pct: pct ? parseFloat(pct) : null };
  };

  const getMySessions = (subj) =>
    sessions.filter(s => s.subject === subj)
      .sort((a, b) => new Date(b.date) - new Date(a.date) || a.hour.localeCompare(b.hour));

  const statusInfo = (pct) =>
    pct >= 75 ? { label: "Safe Zone",  color: "#16a34a", bg: "#f0fdf4", icon: "✅" } :
    pct >= 65 ? { label: "Warning",    color: "#b45309", bg: "#fffbeb", icon: "⚠️" } :
                { label: "Critical",   color: "#dc2626", bg: "#fef2f2", icon: "🚨" };

  const allStats = subjects.map(s => ({ subject: s, ...getStats(s) }));
  const withData = allStats.filter(s => s.total > 0);
  const overall  = withData.length > 0
    ? (withData.reduce((a, s) => a + s.pct, 0) / withData.length).toFixed(1)
    : null;

  const [expanded, setExpanded] = useState(null);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Navbar */}
      <div style={{ background: "linear-gradient(135deg,#1e293b,#0f172a)", padding: "0 32px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "34px", height: "34px", borderRadius: "9px", background: "linear-gradient(135deg,#0ea5e9,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>📊</div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "15px" }}>My Attendance</div>
            <div style={{ color: "#94a3b8", fontSize: "11px" }}>Hour-wise subject attendance</div>
          </div>
        </div>
        <button onClick={() => navigate("/dashboard")} style={{ padding: "8px 18px", background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
          ← Back
        </button>
      </div>

      <div style={{ padding: "26px 32px", maxWidth: "1000px", margin: "0 auto" }}>

        {/* Top row — welcome + overall */}
        <div style={{ display: "flex", gap: "18px", marginBottom: "24px", flexWrap: "wrap" }}>
          <div style={{ background: "linear-gradient(135deg,#0ea5e9,#6366f1)", borderRadius: "18px", padding: "22px 26px", flex: "1.5", minWidth: "220px", color: "white", boxShadow: "0 8px 24px rgba(14,165,233,0.3)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: "-30px", right: "-30px", width: "100px", height: "100px", borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
            <p style={{ margin: "0 0 2px", fontSize: "12px", opacity: 0.8 }}>Welcome,</p>
            <h2 style={{ margin: "0 0 4px", fontSize: "20px", fontWeight: 800 }}>{currentUser.fullName || "Student"}</h2>
            <p style={{ margin: 0, fontSize: "12px", opacity: 0.7 }}>Reg No: {reg || <span style={{ color: "#fde68a" }}>⚠️ Set in Profile</span>}</p>
          </div>
          {overall && (
            <div style={{ background: "white", borderRadius: "18px", padding: "22px", flex: "1", minWidth: "160px", textAlign: "center", boxShadow: "0 4px 14px rgba(0,0,0,0.06)" }}>
              <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>Overall Average</div>
              <div style={{ fontSize: "40px", fontWeight: 900, color: parseFloat(overall) >= 75 ? "#16a34a" : parseFloat(overall) >= 65 ? "#f59e0b" : "#dc2626", lineHeight: 1 }}>{overall}%</div>
              <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "6px" }}>{withData.length} subjects</div>
            </div>
          )}
        </div>

        {/* Reg no warning */}
        {!reg && (
          <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "12px", padding: "12px 18px", marginBottom: "20px", fontSize: "13px", color: "#b45309", fontWeight: 600 }}>
            ⚠️ Your Register Number is not set. Go to <span onClick={() => navigate("/profile")} style={{ textDecoration: "underline", cursor: "pointer" }}>Profile</span> and save it so attendance can be matched correctly.
          </div>
        )}

        {/* Subject Cards */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
          <div style={{ width: "4px", height: "20px", background: "linear-gradient(#0ea5e9,#6366f1)", borderRadius: "4px" }} />
          <h3 style={{ margin: 0, fontWeight: 700, color: "#1e293b" }}>Subject-wise Attendance</h3>
        </div>

        <div style={{ display: "grid", gap: "14px" }}>
          {allStats.map(({ subject, total, attended, absent, pct }) => {
            const isExpanded = expanded === subject;
            const mySessions = getMySessions(subject);

            if (!pct && total === 0) return (
              <div key={subject} style={{ background: "white", borderRadius: "14px", padding: "16px 22px", border: "1.5px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>📚</div>
                  <div>
                    <div style={{ fontWeight: 700, color: "#1e293b" }}>{subject}</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8" }}>No classes held yet</div>
                  </div>
                </div>
                <span style={{ background: "#f1f5f9", color: "#94a3b8", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 600 }}>Pending</span>
              </div>
            );

            const s = statusInfo(pct);
            const circ = 2 * Math.PI * 22;
            const dash = ((pct || 0) / 100) * circ;

            return (
              <div key={subject} style={{ background: "white", borderRadius: "16px", boxShadow: "0 3px 12px rgba(0,0,0,0.06)", border: `1.5px solid ${s.color}22`, overflow: "hidden" }}>
                {/* Card Header */}
                <div style={{ padding: "18px 22px", display: "flex", alignItems: "center", gap: "18px", cursor: "pointer" }} onClick={() => setExpanded(isExpanded ? null : subject)}>
                  {/* Circular progress */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <svg width="60" height="60" viewBox="0 0 60 60">
                      <circle cx="30" cy="30" r="22" fill="none" stroke="#f1f5f9" strokeWidth="5" />
                      <circle cx="30" cy="30" r="22" fill="none" stroke={s.color} strokeWidth="5"
                        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 30 30)" />
                    </svg>
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: "11px", fontWeight: 800, color: s.color }}>{pct}%</div>
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "16px", marginBottom: "5px" }}>{subject}</div>
                    <div style={{ display: "flex", gap: "16px", fontSize: "13px", color: "#64748b" }}>
                      <span>✅ <strong style={{ color: "#16a34a" }}>{attended}</strong> Present</span>
                      <span>❌ <strong style={{ color: "#dc2626" }}>{absent}</strong> Absent</span>
                      <span>📅 <strong>{total}</strong> Total hrs</span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ background: s.bg, color: s.color, padding: "6px 14px", borderRadius: "20px", fontWeight: 700, fontSize: "13px" }}>
                      {s.icon} {s.label}
                    </span>
                    <span style={{ color: "#94a3b8", fontSize: "16px" }}>{isExpanded ? "▲" : "▼"}</span>
                  </div>
                </div>

                {/* Expanded session detail */}
                {isExpanded && (
                  <div style={{ borderTop: "1px solid #f1f5f9", padding: "16px 22px", background: "#f8fafc" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "12px" }}>Session History</div>
                    {mySessions.length === 0 ? (
                      <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>No sessions yet.</p>
                    ) : (
                      <div style={{ display: "grid", gap: "8px" }}>
                        {mySessions.map((session, i) => {
                          const wasAbsent = session.absentees.includes(reg);
                          return (
                            <div key={i} style={{ background: "white", borderRadius: "10px", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", border: `1px solid ${wasAbsent ? "#fecaca" : "#bbf7d0"}` }}>
                              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                                <span style={{ fontSize: "18px" }}>{wasAbsent ? "❌" : "✅"}</span>
                                <div>
                                  <div style={{ fontWeight: 600, color: "#1e293b", fontSize: "14px" }}>
                                    {new Date(session.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                                  </div>
                                  <div style={{ fontSize: "12px", color: "#64748b" }}>{session.hour} • {session.time}{session.dayOrder ? ` • ${session.dayOrder}` : ""}</div>
                                </div>
                              </div>
                              <span style={{ background: wasAbsent ? "#fef2f2" : "#f0fdf4", color: wasAbsent ? "#dc2626" : "#16a34a", padding: "4px 12px", borderRadius: "20px", fontWeight: 700, fontSize: "12px" }}>
                                {wasAbsent ? "Absent" : "Present"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div style={{ background: "white", borderRadius: "12px", padding: "14px 20px", marginTop: "18px", display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <span style={{ fontSize: "12px", color: "#64748b", fontWeight: 700 }}>Status:</span>
          {[["✅ Safe Zone","≥75%","#16a34a","#f0fdf4"],["⚠️ Warning","65–74%","#b45309","#fffbeb"],["🚨 Critical","<65%","#dc2626","#fef2f2"]].map(([l,r,c,b]) => (
            <span key={l} style={{ background: b, color: c, padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 600 }}>{l} {r}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Attendance;
