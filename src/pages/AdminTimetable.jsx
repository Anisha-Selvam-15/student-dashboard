import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { saveTimetableData, getTimetableData } from "../services/timetableService";

const DAYS = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"];
const SEMS = ["Sem 1","Sem 2","Sem 3","Sem 4","Sem 5","Sem 6","Sem 7","Sem 8"];

const DEFAULT_SUBJECTS = [
  { name: "Applied Cryptography",  short: "AC", code: "CS401", credits: 4, staff: "Dr. Smith",    sem: "Sem 1" },
  { name: "Data Structures",       short: "DS", code: "CS302", credits: 4, staff: "Prof. Kumar",  sem: "Sem 1" },
  { name: "Operating Systems",     short: "OS", code: "CS303", credits: 3, staff: "Dr. Patel",    sem: "Sem 2" },
  { name: "Computer Networks",     short: "CN", code: "CS404", credits: 3, staff: "Prof. Raj",    sem: "Sem 2" },
  { name: "Software Engineering",  short: "SE", code: "CS405", credits: 3, staff: "Dr. Meera",   sem: "Sem 3" },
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

const loadJSON = (key, fallback) => {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
};

const TAB_CFG = {
  regular:  { label: "📋 Regular Timetable", color: "#6366f1" },
  cia:      { label: "📝 CIA Exam Schedule",  color: "#f59e0b" },
  semester: { label: "🎓 Semester Schedule",  color: "#10b981" },
  settings: { label: "⚙️ Settings",           color: "#64748b" },
};

function AdminTimetable() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("regular");

  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);
  const [periods,  setPeriods]  = useState(DEFAULT_PERIODS);
  const [regular,  setRegular]  = useState({});
  const [cia,      setCia]      = useState([]);
  const [semester, setSemester] = useState([]);
  const [currentSem, setCurrentSem] = useState("Sem 1");

  useEffect(() => {
    const loadAll = async () => {
      const results = await Promise.all([
        getTimetableData("timetableSubjects"),
        getTimetableData("timetablePeriods"),
        getTimetableData("regularTimetable"),
        getTimetableData("ciaTimetable"),
        getTimetableData("semesterTimetable"),
        getTimetableData("currentSem")
      ]);
      
      if (results[0].success && results[0].data) setSubjects(Array.isArray(results[0].data) ? results[0].data : DEFAULT_SUBJECTS);
      if (results[1].success && results[1].data) setPeriods(results[1].data);
      if (results[2].success && results[2].data) setRegular(results[2].data);
      if (results[3].success && results[3].data) setCia(results[3].data);
      if (results[4].success && results[4].data) setSemester(results[4].data);
      if (results[5].success && results[5].data) setCurrentSem(results[5].data);
    };
    loadAll();
  }, []);

  const saveCurrentSem = async (val) => {
    await saveTimetableData("currentSem", val);
    setCurrentSem(val);
  };

  const [filterSem, setFilterSem] = useState("All");

  // settings state
  const [newSubjName,    setNewSubjName]    = useState("");
  const [newSubjShort,   setNewSubjShort]   = useState("");
  const [newSubjCode,    setNewSubjCode]    = useState("");
  const [newSubjCredits, setNewSubjCredits] = useState("");
  const [newSubjStaff,   setNewSubjStaff]   = useState("");
  const [newSubjSem,     setNewSubjSem]     = useState("Sem 1");
  const [newPeriodLabel, setNewPeriodLabel] = useState("");
  const [newPeriodStart, setNewPeriodStart] = useState("");
  const [newPeriodEnd,   setNewPeriodEnd]   = useState("");

  // timetable state
  const [selected, setSelected] = useState(null);
  const [cellSubj, setCellSubj] = useState("");

  // exam state
  const [examSubj,  setExamSubj]  = useState("");
  const [examDate,  setExamDate]  = useState("");
  const [examStart, setExamStart] = useState("");
  const [examEnd,   setExamEnd]   = useState("");
  const [examHall,  setExamHall]  = useState("");

  const FIXED = { "Tutor Ward Meeting": "TWM", "Library": "Lib" };
  const getColor = (name) => FIXED[name] ? "#64748b" : SUBJ_COLORS[subjects.findIndex(s => s.name === name) % SUBJ_COLORS.length] || "#64748b";
  const getShortAdmin = (name) => FIXED[name] || subjects.find(s => s.name === name)?.short || name;
  const fmtTime = (t) => { if (!t) return ""; const [h, m] = t.split(":"); const hr = +h; return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? "PM" : "AM"}`; };

  const saveSubjects = async (updated) => {
    await saveTimetableData("timetableSubjects", updated);
    setSubjects(updated);
  };
  
  const savePeriods = async (updated) => {
    await saveTimetableData("timetablePeriods", updated);
    setPeriods(updated);
  };

  const addSubject = () => {
    if (!newSubjName.trim()) return;
    saveSubjects([...subjects, {
      name: newSubjName.trim(),
      short: newSubjShort.trim() || newSubjName.trim().slice(0,3).toUpperCase(),
      code: newSubjCode.trim(),
      credits: newSubjCredits ? +newSubjCredits : "",
      staff: newSubjStaff.trim(),
      sem: newSubjSem,
    }]);
    setNewSubjName(""); setNewSubjShort(""); setNewSubjCode(""); setNewSubjCredits(""); setNewSubjStaff("");
  };

  const deleteSubject = (i) => saveSubjects(subjects.filter((_, idx) => idx !== i));

  const addPeriod = () => {
    if (!newPeriodLabel || !newPeriodStart || !newPeriodEnd) return;
    const isBreak = newPeriodLabel === "Break" || newPeriodLabel === "Lunch";
    savePeriods([...periods, { label: newPeriodLabel, start: newPeriodStart, end: newPeriodEnd, isBreak }]);
    setNewPeriodLabel(""); setNewPeriodStart(""); setNewPeriodEnd("");
  };

  const deletePeriod = (i) => savePeriods(periods.filter((_, idx) => idx !== i));

  const saveCell = async () => {
    if (!selected) return;
    const updated = { ...regular };
    if (!updated[selected.day]) updated[selected.day] = {};
    if (cellSubj) updated[selected.day][selected.period] = cellSubj;
    else delete updated[selected.day][selected.period];
    await saveTimetableData("regularTimetable", updated);
    setRegular(updated);
    setSelected(null); setCellSubj("");
  };

  const clearCell = async (day, period) => {
    const updated = { ...regular };
    if (updated[day]) delete updated[day][period];
    await saveTimetableData("regularTimetable", updated);
    setRegular({ ...updated });
    setSelected(null);
  };

  const addExam = async (list, setList, key) => {
    if (!examSubj || !examDate || !examStart || !examEnd) { alert("Fill all required fields."); return; }
    const updated = [...list, { subject: examSubj, date: examDate, startTime: examStart, endTime: examEnd, hall: examHall }];
    await saveTimetableData(key, updated);
    setList(updated);
    setExamDate(""); setExamStart(""); setExamEnd(""); setExamHall("");
  };

  const deleteExam = async (list, setList, key, i) => {
    const updated = list.filter((_, idx) => idx !== i);
    await saveTimetableData(key, updated);
    setList(updated);
  };

  const cfg = TAB_CFG[tab];
  const filteredSubjects = filterSem === "All" ? subjects : subjects.filter(s => s.sem === filterSem);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#1e293b,#0f172a)", padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{ fontSize: "18px" }}>📅</div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "13px" }}>Timetable Management</div>
            <div style={{ color: "#94a3b8", fontSize: "10px", display: "none" }}>Configure subjects, timings & schedule</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <button onClick={() => alert("✅ All changes are automatically saved to Firebase!")} style={{ padding: "6px 12px", background: "#10b981", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 700, fontSize: "11px", whiteSpace: "nowrap" }}>
            ✅ Auto-Saved
          </button>
          <button onClick={() => navigate("/admin-dashboard")} style={{ padding: "6px 12px", background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "6px", cursor: "pointer", fontWeight: 600, fontSize: "11px" }}>
            Back
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "0 12px", display: "flex", overflowX: "auto" }}>
        {Object.entries(TAB_CFG).map(([key, c]) => (
          <button key={key} onClick={() => { setTab(key); setSelected(null); }} style={{ padding: "10px 14px", border: "none", background: "none", cursor: "pointer", fontWeight: 700, fontSize: "12px", color: tab === key ? c.color : "#64748b", borderBottom: tab === key ? `3px solid ${c.color}` : "3px solid transparent", whiteSpace: "nowrap" }}>
            {c.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "16px 12px", maxWidth: "1100px", margin: "0 auto" }}>

        {/* ── SETTINGS ── */}
        {tab === "settings" && (
          <div style={{ display: "grid", gap: "24px" }}>

            {/* Subjects */}
            <div style={{ background: "white", borderRadius: "18px", padding: "24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "18px" }}>
                <div style={{ width: "4px", height: "20px", background: "#6366f1", borderRadius: "4px" }} />
                <h3 style={{ margin: 0, fontWeight: 700, color: "#1e293b", fontSize: "15px" }}>Subjects</h3>
              </div>

              {/* Add subject */}
              <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap", alignItems: "flex-end" }}>
                <div>
                  <label style={lbl}>Full Name</label>
                  <input placeholder="e.g. Applied Cryptography" value={newSubjName} onChange={e => setNewSubjName(e.target.value)} style={{ ...inp, width: "200px" }} />
                </div>
                <div>
                  <label style={lbl}>Short Form</label>
                  <input placeholder="e.g. AC" value={newSubjShort} onChange={e => setNewSubjShort(e.target.value)} style={{ ...inp, width: "80px" }} maxLength={6} />
                </div>
                <div>
                  <label style={lbl}>Course Code</label>
                  <input placeholder="e.g. CS401" value={newSubjCode} onChange={e => setNewSubjCode(e.target.value)} style={{ ...inp, width: "100px" }} />
                </div>
                <div>
                  <label style={lbl}>Credits</label>
                  <input type="number" placeholder="4" min={1} max={6} value={newSubjCredits} onChange={e => setNewSubjCredits(e.target.value)} style={{ ...inp, width: "75px" }} />
                </div>
                <div>
                  <label style={lbl}>Staff Name</label>
                  <input placeholder="e.g. Dr. Smith" value={newSubjStaff} onChange={e => setNewSubjStaff(e.target.value)} style={{ ...inp, width: "150px" }} />
                </div>
                <div>
                  <label style={lbl}>Semester</label>
                  <select value={newSubjSem} onChange={e => setNewSubjSem(e.target.value)} style={{ ...inp, width: "100px" }}>
                    {SEMS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <button onClick={addSubject} style={{ padding: "10px 22px", background: "#6366f1", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}>+ Add</button>
              </div>

              {/* Filter by sem */}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
                {["All", ...SEMS].map(s => (
                  <button key={s} onClick={() => setFilterSem(s)} style={{ padding: "5px 14px", borderRadius: "20px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: "12px", background: filterSem === s ? "#6366f1" : "#f1f5f9", color: filterSem === s ? "white" : "#64748b" }}>
                    {s}
                  </button>
                ))}
              </div>

              {/* Subject list */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {filteredSubjects.map((s, i) => {
                  const globalIdx = subjects.indexOf(s);
                  return (
                    <div key={globalIdx} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 16px", background: `${SUBJ_COLORS[globalIdx % SUBJ_COLORS.length]}08`, border: `1.5px solid ${SUBJ_COLORS[globalIdx % SUBJ_COLORS.length]}33`, borderRadius: "10px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "11px", fontWeight: 700, color: "white", background: "#6366f1", padding: "2px 8px", borderRadius: "10px" }}>{s.sem}</span>
                      <span style={{ fontWeight: 800, fontSize: "14px", color: SUBJ_COLORS[globalIdx % SUBJ_COLORS.length], minWidth: "36px" }}>{s.short}</span>
                      <span style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b", flex: 1 }}>{s.name}</span>
                      {s.code    && <span style={{ fontSize: "12px", color: "#64748b", background: "#f1f5f9", padding: "2px 10px", borderRadius: "6px", fontWeight: 600 }}>{s.code}</span>}
                      {s.credits && <span style={{ fontSize: "12px", color: SUBJ_COLORS[globalIdx % SUBJ_COLORS.length], background: `${SUBJ_COLORS[globalIdx % SUBJ_COLORS.length]}15`, padding: "2px 10px", borderRadius: "6px", fontWeight: 700 }}>{s.credits} cr</span>}
                      {s.staff   && <span style={{ fontSize: "12px", color: "#475569" }}>👤 {s.staff}</span>}
                      <button onClick={() => deleteSubject(globalIdx)} style={{ marginLeft: "auto", background: "#fee2e2", border: "none", cursor: "pointer", color: "#dc2626", fontSize: "12px", fontWeight: 600, padding: "4px 10px", borderRadius: "7px" }}>Delete</button>
                    </div>
                  );
                })}
                {filteredSubjects.length === 0 && <span style={{ color: "#94a3b8", fontSize: "13px" }}>No subjects found.</span>}
              </div>
            </div>

            {/* Periods */}
            <div style={{ background: "white", borderRadius: "18px", padding: "24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "18px" }}>
                <div style={{ width: "4px", height: "20px", background: "#10b981", borderRadius: "4px" }} />
                <h3 style={{ margin: 0, fontWeight: 700, color: "#1e293b", fontSize: "15px" }}>Current Semester</h3>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {SEMS.map(s => (
                  <button key={s} onClick={() => saveCurrentSem(s)} style={{ padding: "8px 20px", borderRadius: "20px", border: "none", cursor: "pointer", fontWeight: 700, fontSize: "13px", background: currentSem === s ? "#6366f1" : "#f1f5f9", color: currentSem === s ? "white" : "#64748b", boxShadow: currentSem === s ? "0 4px 12px #6366f155" : "none" }}>
                    {s}
                  </button>
                ))}
              </div>
              <div style={{ marginTop: "12px", fontSize: "13px", color: "#64748b" }}>Selected: <strong style={{ color: "#6366f1" }}>{currentSem}</strong> — this will show as the timetable heading for students.</div>
            </div>

            {/* Periods */}
            <div style={{ background: "white", borderRadius: "18px", padding: "24px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "18px" }}>
                <div style={{ width: "4px", height: "20px", background: "#f59e0b", borderRadius: "4px" }} />
                <h3 style={{ margin: 0, fontWeight: 700, color: "#1e293b", fontSize: "15px" }}>Periods & Timings</h3>
              </div>
              <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap", alignItems: "flex-end" }}>
                <div>
                  <label style={lbl}>Label</label>
                  <select value={newPeriodLabel} onChange={e => setNewPeriodLabel(e.target.value)} style={{ ...inp, width: "140px" }}>
                    <option value="">— Select —</option>
                    {["1st Hour","2nd Hour","3rd Hour","4th Hour","5th Hour","6th Hour","7th Hour","8th Hour","Break","Lunch"].map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div><label style={lbl}>Start Time</label><input type="time" value={newPeriodStart} onChange={e => setNewPeriodStart(e.target.value)} style={{ ...inp, width: "120px" }} /></div>
                <div><label style={lbl}>End Time</label><input type="time" value={newPeriodEnd} onChange={e => setNewPeriodEnd(e.target.value)} style={{ ...inp, width: "120px" }} /></div>
                <button onClick={addPeriod} style={{ padding: "10px 22px", background: "#f59e0b", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}>+ Add</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {periods.map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 16px", borderRadius: "10px", background: p.isBreak ? "#f0fdf4" : "#f8fafc", border: `1px solid ${p.isBreak ? "#bbf7d0" : "#e2e8f0"}` }}>
                    <span style={{ fontWeight: 700, fontSize: "13px", color: p.isBreak ? "#16a34a" : "#4f46e5", minWidth: "80px" }}>{p.label}</span>
                    <span style={{ fontSize: "13px", color: "#64748b" }}>{fmtTime(p.start)} – {fmtTime(p.end)}</span>
                    <span style={{ marginLeft: "auto", fontSize: "11px", fontWeight: 600, color: p.isBreak ? "#16a34a" : "#6366f1", background: p.isBreak ? "#dcfce7" : "#eef2ff", padding: "2px 10px", borderRadius: "20px" }}>
                      {p.isBreak ? "Break" : "Class"}
                    </span>
                    <button onClick={() => deletePeriod(i)} style={{ padding: "4px 10px", background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "7px", cursor: "pointer", fontSize: "11px", fontWeight: 600 }}>Delete</button>
                  </div>
                ))}
                {periods.length === 0 && <span style={{ color: "#94a3b8", fontSize: "13px" }}>No periods added yet.</span>}
              </div>
            </div>
          </div>
        )}

        {/* ── REGULAR TIMETABLE ── */}
        {tab === "regular" && (
          <>
            {currentSem && (
              <div style={{ textAlign: "center", marginBottom: "12px" }}>
                <span style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "white", fontWeight: 800, fontSize: "16px", padding: "8px 32px", borderRadius: "20px", display: "inline-block" }}>📅 {currentSem} Timetable</span>
              </div>
            )}
            <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: "12px", padding: "12px 18px", marginBottom: "20px", fontSize: "13px", color: "#4338ca", textAlign: "center" }}>
              💡 Click any class cell to assign a subject. Configure subjects &amp; timings in the <strong>Settings</strong> tab.
            </div>

            <div style={{ background: "white", borderRadius: "18px", overflow: "auto", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginBottom: "20px", WebkitOverflowScrolling: "touch" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
                <thead>
                  <tr>
                    <th style={{ ...gth, background: "#1e293b", color: "white", width: "100px" }}>Day</th>
                    {periods.map(period => {
                      const isLunch = period.label.toLowerCase().includes("lunch");
                      return (
                        <th key={period.label} style={{ ...gth, background: period.isBreak ? (isLunch ? "#92400e" : "#166534") : "linear-gradient(135deg,#1e293b,#334155)", color: "white", minWidth: "80px" }}>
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
                        const isSelected = selected?.day === day && selected?.period === period.label;
                        return (
                          <td key={period.label} style={{ padding: "6px", border: "1px solid #f1f5f9", cursor: "pointer" }}
                            onClick={() => { setSelected({ day, period: period.label }); setCellSubj(subj); }}
                          >
                            <div style={{ minHeight: "52px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", padding: "8px", background: isSelected ? "#eef2ff" : subj ? `${getColor(subj)}15` : "#f8fafc", border: isSelected ? "2px solid #6366f1" : subj ? `1.5px solid ${getColor(subj)}44` : "1.5px dashed #e2e8f0", transition: "all 0.15s" }}>
                              {subj ? <span style={{ fontWeight: 800, fontSize: "14px", color: getColor(subj) }}>{getShortAdmin(subj)}</span>
                                     : <span style={{ color: "#d1d5db", fontSize: "18px" }}>+</span>}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cell Editor */}
            {selected && (
              <div style={{ background: "white", borderRadius: "16px", padding: "22px", marginBottom: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", border: "2px solid #6366f1" }}>
                <h3 style={{ margin: "0 0 14px", fontWeight: 700, color: "#1e293b", fontSize: "15px" }}>
                  Assign Subject — <span style={{ color: "#6366f1" }}>{selected.day}, {selected.period}</span>
                </h3>
                <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                  <select value={cellSubj} onChange={e => setCellSubj(e.target.value)} style={{ padding: "10px 14px", borderRadius: "10px", border: "1.5px solid #e2e8f0", fontSize: "14px", background: "#f8fafc", minWidth: "280px" }}>
                    <option value="">— Free / Empty —</option>
                    {SEMS.map(sem => {
                      const semSubjs = subjects.filter(s => s.sem === sem);
                      return semSubjs.length > 0 ? (
                        <optgroup key={sem} label={sem}>
                          {semSubjs.map(s => <option key={s.name} value={s.name}>{s.short} — {s.name}</option>)}
                        </optgroup>
                      ) : null;
                    })}
                    <option value="Tutor Ward Meeting">TWM — Tutor Ward Meeting</option>
                    <option value="Library">Lib — Library</option>
                  </select>
                  <button onClick={saveCell} style={{ padding: "10px 24px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}>✅ Save</button>
                  {regular[selected.day]?.[selected.period] && (
                    <button onClick={() => clearCell(selected.day, selected.period)} style={{ padding: "10px 18px", background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "13px" }}>🗑 Clear</button>
                  )}
                  <button onClick={() => setSelected(null)} style={{ padding: "10px 16px", background: "#f1f5f9", color: "#64748b", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Legend */}
            <div style={{ background: "white", borderRadius: "14px", padding: "16px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <div style={{ fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "10px" }}>Subjects</div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {subjects.map((s, i) => (
                  <span key={s.name} style={{ background: `${SUBJ_COLORS[i % SUBJ_COLORS.length]}15`, color: SUBJ_COLORS[i % SUBJ_COLORS.length], border: `1.5px solid ${SUBJ_COLORS[i % SUBJ_COLORS.length]}33`, padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 600 }}>
                    <strong>{s.short}</strong> — {s.name}{s.code ? ` (${s.code})` : ""}{s.credits ? ` · ${s.credits}cr` : ""}{s.staff ? ` · 👤 ${s.staff}` : ""}{s.sem ? ` · ${s.sem}` : ""}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── CIA / SEMESTER ── */}
        {(tab === "cia" || tab === "semester") && (() => {
          const list    = tab === "cia" ? cia      : semester;
          const setList = tab === "cia" ? setCia    : setSemester;
          const key     = tab === "cia" ? "ciaTimetable" : "semesterTimetable";
          return (
            <>
              <div style={{ background: "white", borderRadius: "18px", padding: "24px", marginBottom: "20px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "18px" }}>
                  <div style={{ width: "4px", height: "20px", background: cfg.color, borderRadius: "4px" }} />
                  <h3 style={{ margin: 0, fontWeight: 700, color: "#1e293b", fontSize: "15px" }}>Add Exam Entry</h3>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: "12px", alignItems: "end" }}>
                  <div>
                    <label style={lbl}>Subject</label>
                    <select value={examSubj} onChange={e => setExamSubj(e.target.value)} style={inp}>
                      <option value="">— Select —</option>
                      {SEMS.map(sem => {
                        const semSubjs = subjects.filter(s => s.sem === sem);
                        return semSubjs.length > 0 ? (
                          <optgroup key={sem} label={sem}>
                            {semSubjs.map(s => <option key={s.name} value={s.name}>{s.short} — {s.name}</option>)}
                          </optgroup>
                        ) : null;
                      })}
                    </select>
                  </div>
                  <div><label style={lbl}>Date</label><input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} style={inp} /></div>
                  <div><label style={lbl}>Start Time</label><input type="time" value={examStart} onChange={e => setExamStart(e.target.value)} style={inp} /></div>
                  <div><label style={lbl}>End Time</label><input type="time" value={examEnd} onChange={e => setExamEnd(e.target.value)} style={inp} /></div>
                  <div><label style={lbl}>Hall (optional)</label><input placeholder="e.g. Hall A" value={examHall} onChange={e => setExamHall(e.target.value)} style={inp} /></div>
                </div>
                <button onClick={() => addExam(list, setList, key)} style={{ marginTop: "14px", padding: "10px 26px", background: cfg.color, color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}>+ Add Exam</button>
              </div>

              <div style={{ background: "white", borderRadius: "18px", overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
                <div style={{ padding: "15px 22px", background: cfg.color }}>
                  <h3 style={{ margin: 0, fontWeight: 700, color: "white", fontSize: "15px" }}>{cfg.label} — {list.length} entries</h3>
                </div>
                {list.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}><div style={{ fontSize: "36px", marginBottom: "10px" }}>📭</div><p>No entries yet.</p></div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead><tr style={{ background: "#f8fafc" }}>{["#","Subject","Date","Start","End","Hall",""].map(h => <th key={h} style={ath}>{h}</th>)}</tr></thead>
                    <tbody>
                      {[...list].sort((a,b) => new Date(a.date)-new Date(b.date)).map((e,i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={atd}>{i+1}</td>
                          <td style={atd}><span style={{ fontWeight:700, color:"#1e293b" }}>{e.subject}</span></td>
                          <td style={atd}>{new Date(e.date).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</td>
                          <td style={atd}>{e.startTime}</td><td style={atd}>{e.endTime}</td><td style={atd}>{e.hall||"—"}</td>
                          <td style={atd}><button onClick={()=>deleteExam(list,setList,key,i)} style={{ padding:"5px 12px", background:"#fee2e2", color:"#dc2626", border:"none", borderRadius:"7px", cursor:"pointer", fontWeight:600, fontSize:"12px" }}>Delete</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}

const lbl = { display:"block", fontSize:"11px", fontWeight:600, color:"#64748b", marginBottom:"5px", textTransform:"uppercase", letterSpacing:"0.05em" };
const inp = { width:"100%", padding:"10px 12px", borderRadius:"9px", border:"1.5px solid #e2e8f0", boxSizing:"border-box", fontSize:"13px", background:"#f8fafc" };
const gth = { padding:"12px 10px", textAlign:"center", fontWeight:600, fontSize:"13px", border:"1px solid #334155" };
const ath = { padding:"11px 14px", textAlign:"left", fontWeight:600, color:"#64748b", fontSize:"12px", textTransform:"uppercase" };
const atd = { padding:"13px 14px", fontSize:"14px", color:"#475569" };

export default AdminTimetable;
