import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createAttendanceSession, getAllAttendanceSessions } from "../services/attendanceService";
import { getAllStudents } from "../services/studentService";
import { getTimetableData, saveTimetableData } from "../services/timetableService";
import Card from "../components/Card";

const DAYS = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"];

const DEFAULT_PERIODS = [
  { label: "1st Hour", start: "08:15", end: "09:15", isBreak: false },
  { label: "2nd Hour", start: "09:15", end: "10:15", isBreak: false },
  { label: "Break",    start: "10:15", end: "10:45", isBreak: true  },
  { label: "3rd Hour", start: "10:45", end: "11:45", isBreak: false },
  { label: "4th Hour", start: "11:45", end: "12:45", isBreak: false },
  { label: "Lunch",    start: "12:45", end: "13:45", isBreak: true  },
  { label: "5th Hour", start: "13:45", end: "14:45", isBreak: false },
];

const fmtTime = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hr = +h;
  if (hr === 0) return `12:${m} AM`;
  if (hr === 12) return `12:${m} PM`;
  return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? "PM" : "AM"}`;
};

function AdminAttendance() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [hours, setHours] = useState([]);

  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [dayOrder, setDayOrder] = useState("Day 1");
  const [hourIdx, setHourIdx] = useState(0);
  const [absentees, setAbsentees] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    getAllAttendanceSessions().then((result) => {
      if (result.success) setSessions(result.sessions);
    });
    
    getAllStudents().then((result) => {
      if (result.success) {
        const approved = result.students.filter((st) => st.status === "approved");
        setStudents(approved);
      }
    });
    
    getTimetableData("timetableSubjects").then((result) => {
      if (result.success && result.data) {
        const list = Array.isArray(result.data) ? result.data.map((s) => s.name) : [];
        setSubjects(list);
        if (list.length > 0) setSubject(list[0]);
      }
    });
    
    getTimetableData("timetablePeriods").then(async (result) => {
      if (result.success && result.data && Array.isArray(result.data) && result.data.length > 0) {
        const mapped = result.data
          .filter((p) => !p.isBreak)
          .map((p) => ({ label: p.label, time: `${fmtTime(p.start)} – ${fmtTime(p.end)}` }));
        setHours(mapped);
      } else {
        // No periods in Firebase — seed defaults
        await saveTimetableData("timetablePeriods", DEFAULT_PERIODS);
        const mapped = DEFAULT_PERIODS
          .filter((p) => !p.isBreak)
          .map((p) => ({ label: p.label, time: `${fmtTime(p.start)} – ${fmtTime(p.end)}` }));
        setHours(mapped);
      }
    });
  }, []);

  const markAttendance = async () => {
    const absentList = absentees.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    const expandedList = absentList.map((input) => {
      const full = students.find((st) => {
        const reg = (st.registerNumber || "").toUpperCase();
        return reg === input || reg.endsWith(input);
      });
      return full ? (full.registerNumber || "").toUpperCase() : input;
    });
    const hour = hours[hourIdx];
    if (!hour) {
      alert("No periods configured.");
      return;
    }
    const newSession = {
      subject,
      date,
      dayOrder,
      hour: hour.label,
      time: hour.time,
      absentees: expandedList,
    };
    
    const result = await createAttendanceSession(newSession);
    
    if (result.success) {
      const updated = [...sessions, { id: result.id, ...newSession }];
      setSessions(updated);
      setAbsentees("");
      alert("✅ Attendance marked successfully!");
    } else {
      alert("❌ Failed to mark attendance. Please try again.");
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <div style={styles.iconBox}>📊</div>
            <div>
              <h1 style={styles.headerTitle}>Attendance Management</h1>
              <p style={styles.headerSubtitle}>
                Track & manage attendance for {students.length} students
              </p>
            </div>
          </div>
          <button onClick={() => navigate("/admin-dashboard")} style={styles.backButton}>
            ← Back
          </button>
        </div>
      </div>

      <div style={styles.container}>
        <Card style={styles.mainCard}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <div style={styles.titleBar} />
              Mark Attendance
            </div>
            <div style={styles.studentCount}>
              <span style={styles.countIcon}>👥</span>
              {students.length} students
            </div>
          </div>

          <div style={{
            ...styles.formRow,
            gridTemplateColumns: isMobile ? "1fr" : "2fr 1.5fr 1fr 1fr",
          }}>
            <div style={styles.formCol}>
              <label style={styles.label}>SUBJECT</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} style={styles.select}>
                {subjects.length === 0 && <option>No subjects configured</option>}
                {subjects.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            <div style={styles.formCol}>
              <label style={styles.label}>DATE</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.formCol}>
              <label style={styles.label}>DAY ORDER</label>
              <select value={dayOrder} onChange={(e) => setDayOrder(e.target.value)} style={styles.select}>
                {DAYS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>

            <div style={styles.formCol}>
              <label style={styles.label}>HOUR</label>
              <select value={hourIdx} onChange={(e) => setHourIdx(Number(e.target.value))} style={styles.select}>
                {hours.length === 0 && <option value={0}>No periods configured</option>}
                {hours.map((h, i) => (
                  <option key={i} value={i}>
                    {h.label} ({h.time})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hours[hourIdx] && (
            <div style={styles.previewCard}>
              <div style={styles.previewLeft}>
                <div style={styles.previewLabel}>Subject:</div>
                <div style={styles.previewValue}>{subject}</div>
              </div>
              <div style={styles.previewLeft}>
                <div style={styles.previewLabel}>Hour:</div>
                <div style={styles.previewValue}>{hours[hourIdx].label}</div>
              </div>
              <div style={styles.previewLeft}>
                <div style={styles.previewLabel}>Time:</div>
                <div style={styles.previewValue}>{hours[hourIdx].time}</div>
              </div>
              <div style={styles.previewBadges}>
                <span style={styles.dayBadge}>{dayOrder}</span>
                <span style={styles.dateBadge}>
                  {new Date(date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          )}

          <div style={styles.absenteesSection}>
            <label style={styles.label}>ABSENT STUDENTS — REGISTER NUMBERS</label>
            <textarea
              placeholder="Enter register numbers (comma separated)"
              value={absentees}
              onChange={(e) => setAbsentees(e.target.value)}
              rows={2}
              style={styles.textarea}
            />
          </div>

          <button onClick={markAttendance} style={styles.submitButton}>
            ✅ Submit Attendance
          </button>
        </Card>

        <Card style={styles.mainCard}>
          <div style={styles.viewRecordsSection}>
            <div>
              <div style={styles.recordsTitle}>Attendance Records</div>
              <div style={styles.recordsSubtitle}>View all submitted attendance records</div>
            </div>
            <button onClick={() => navigate("/admin-attendance-records")} style={styles.viewRecordsButton}>
              View Records →
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    background: "#f3f4f6",
  },
  header: {
    background: "#1e293b",
    borderBottom: "1px solid #334155",
    padding: "1.25rem 2rem",
  },
  headerContent: {
    maxWidth: "1280px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  iconBox: {
    width: "2.75rem",
    height: "2.75rem",
    borderRadius: "0.75rem",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.5rem",
  },
  headerTitle: {
    color: "white",
    fontSize: "1.125rem",
    fontWeight: 700,
    margin: "0 0 0.25rem 0",
  },
  headerSubtitle: {
    color: "#94a3b8",
    fontSize: "0.8125rem",
    margin: 0,
  },
  backButton: {
    padding: "0.5rem 1.25rem",
    background: "rgba(255,255,255,0.1)",
    color: "white",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
  },
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  mainCard: {
    padding: "1.5rem",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
  },
  cardTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    fontSize: "1.125rem",
    fontWeight: 700,
    color: "#1f2937",
  },
  titleBar: {
    width: "0.25rem",
    height: "1.5rem",
    background: "#6366f1",
    borderRadius: "9999px",
  },
  studentCount: {
    background: "#eef2ff",
    color: "#6366f1",
    padding: "0.375rem 0.875rem",
    borderRadius: "9999px",
    fontSize: "0.8125rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "0.375rem",
  },
  countIcon: {
    fontSize: "0.875rem",
  },
  formRow: {
    display: "grid",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  formCol: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.6875rem",
    fontWeight: 700,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  labelHint: {
    fontWeight: 400,
    textTransform: "none",
    color: "#9ca3af",
  },
  input: {
    padding: "0.625rem 0.75rem",
    border: "1px solid #e5e7eb",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    background: "white",
  },
  select: {
    padding: "0.625rem 0.75rem",
    border: "1px solid #e5e7eb",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    background: "white",
  },
  previewCard: {
    background: "#f3f4f6",
    border: "1px solid #e5e7eb",
    borderRadius: "0.625rem",
    padding: "0.75rem 1rem",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  previewLeft: {
    display: "flex",
    alignItems: "center",
    gap: "0.375rem",
  },
  previewLabel: {
    fontSize: "0.6875rem",
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
  },
  previewValue: {
    fontSize: "0.8125rem",
    fontWeight: 600,
    color: "#1f2937",
  },
  previewBadges: {
    display: "flex",
    gap: "0.5rem",
  },
  dayBadge: {
    background: "#dcfce7",
    color: "#16a34a",
    padding: "0.25rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  dateBadge: {
    background: "#e5e7eb",
    color: "#4b5563",
    padding: "0.25rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  absenteesSection: {
    marginBottom: "1.5rem",
  },
  textarea: {
    width: "100%",
    padding: "0.75rem",
    border: "1px solid #e5e7eb",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    fontFamily: "monospace",
    resize: "vertical",
    marginTop: "0.5rem",
  },
  submitButton: {
    width: "100%",
    padding: "0.875rem",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "0.625rem",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "0.9375rem",
    boxShadow: "0 4px 14px rgba(99,102,241,0.3)",
  },
  viewRecordsSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    flexWrap: "wrap",
  },
  recordsTitle: {
    fontSize: "1rem",
    fontWeight: 700,
    color: "#1f2937",
    marginBottom: "0.25rem",
  },
  recordsSubtitle: {
    fontSize: "0.8125rem",
    color: "#6b7280",
  },
  viewRecordsButton: {
    padding: "0.625rem 1.25rem",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
    whiteSpace: "nowrap",
  },
};

export default AdminAttendance;
