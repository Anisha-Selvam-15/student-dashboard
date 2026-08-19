import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllAttendanceSessions, deleteAttendanceSession } from "../services/attendanceService";
import { getAllStudents, updateStudent } from "../services/studentService";
import { db } from "../firebase";
import { doc, updateDoc } from "firebase/firestore";
import Card from "../components/Card";

function AdminAttendanceRecords() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [sessRes, stuRes] = await Promise.all([
      getAllAttendanceSessions(),
      getAllStudents(),
    ]);
    if (sessRes.success) setSessions(sessRes.sessions);
    if (stuRes.success) setStudents(stuRes.students.filter((s) => s.status === "approved"));
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("Delete this attendance record?")) return;
    const result = await deleteAttendanceSession(id);
    if (result.success) setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const removeAbsentee = async (sessionId, regNo) => {
    const session = sessions.find((s) => s.id === sessionId);
    if (!session) return;
    const updatedAbsentees = session.absentees.filter((r) => r !== regNo);
    try {
      await updateDoc(doc(db, "attendance", sessionId), { absentees: updatedAbsentees });
      setSessions((prev) =>
        prev.map((s) => s.id === sessionId ? { ...s, absentees: updatedAbsentees } : s)
      );
    } catch (e) {
      alert("Failed to update: " + e.message);
    }
  };

  const getStudentName = (regNo) => {
    const s = students.find((st) => (st.registerNumber || "").toUpperCase() === regNo.toUpperCase());
    return s ? s.fullName : regNo;
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <div style={styles.iconBox}>📋</div>
            <div>
              <h1 style={styles.headerTitle}>Attendance Records</h1>
              <p style={styles.headerSubtitle}>View and manage all attendance sessions</p>
            </div>
          </div>
          <button onClick={() => navigate("/admin/attendance")} style={styles.backButton}>
            ← Back
          </button>
        </div>
      </div>

      <div style={styles.container}>
        <Card style={styles.mainCard}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <div style={styles.titleBar} />
              All Records
            </div>
            <span style={styles.countBadge}>{sessions.length}</span>
          </div>

          {sessions.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <p style={styles.emptyText}>No attendance records yet.</p>
            </div>
          ) : (
            <div style={styles.recordsList}>
              {[...sessions]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((session) => {
                  const absentees = Array.isArray(session.absentees) ? session.absentees.filter(Boolean) : [];
                  const totalStudents = students.length;
                  const absentCount = absentees.length;
                  const presentCount = totalStudents - absentCount;
                  const pct = totalStudents > 0 ? ((presentCount / totalStudents) * 100).toFixed(0) : 0;
                  const isExpanded = expanded === session.id;

                  return (
                    <div key={session.id} style={styles.recordCard}>
                      {/* Header Row */}
                      <div style={styles.recordTop}>
                        <div style={styles.recordLeft}>
                          <div style={styles.recordSubject}>{session.subject}</div>
                          <div style={styles.recordMeta}>
                            {session.hour} • {session.time} • {session.dayOrder}
                          </div>
                        </div>
                        <div style={styles.recordRight}>
                          <span style={styles.recordDate}>
                            {new Date(session.date).toLocaleDateString("en-US", {
                              month: "short", day: "numeric", year: "numeric",
                            })}
                          </span>
                          <span style={{
                            ...styles.pctBadge,
                            background: pct >= 75 ? "#f0fdf4" : pct >= 65 ? "#fffbeb" : "#fef2f2",
                            color: pct >= 75 ? "#16a34a" : pct >= 65 ? "#b45309" : "#dc2626",
                          }}>
                            {presentCount}/{totalStudents} ({pct}%)
                          </span>
                          <button
                            onClick={() => setExpanded(isExpanded ? null : session.id)}
                            style={styles.expandBtn}
                          >
                            {isExpanded ? "▲ Hide" : "▼ Absentees"}
                          </button>
                          <button onClick={() => deleteRecord(session.id)} style={styles.deleteButton}>
                            🗑️
                          </button>
                        </div>
                      </div>

                      {/* Absentees List */}
                      {isExpanded && (
                        <div style={styles.absenteeSection}>
                          <div style={styles.absenteeTitle}>
                            Absentees ({absentCount})
                          </div>
                          {absentees.length === 0 ? (
                            <div style={styles.noAbsentees}>🎉 All students were present</div>
                          ) : (
                            <div style={styles.absenteeList}>
                              {absentees.map((regNo) => (
                                <div key={regNo} style={styles.absenteeChip}>
                                  <span style={styles.absenteeReg}>{regNo}</span>
                                  <span style={styles.absenteeName}>{getStudentName(regNo)}</span>
                                  <button
                                    onClick={() => removeAbsentee(session.id, regNo)}
                                    style={styles.removeBtn}
                                    title="Mark as Present"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { minHeight: "100vh", background: "#f3f4f6" },
  header: { background: "#1e293b", borderBottom: "1px solid #334155", padding: "1.25rem 2rem" },
  headerContent: { maxWidth: "1280px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerLeft: { display: "flex", alignItems: "center", gap: "1rem" },
  iconBox: { width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" },
  headerTitle: { color: "white", fontSize: "1.125rem", fontWeight: 700, margin: "0 0 0.25rem 0" },
  headerSubtitle: { color: "#94a3b8", fontSize: "0.8125rem", margin: 0 },
  backButton: { padding: "0.5rem 1.25rem", background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "0.5rem", cursor: "pointer", fontWeight: 600, fontSize: "0.875rem" },
  container: { maxWidth: "1280px", margin: "0 auto", padding: "2rem" },
  mainCard: { padding: "1.5rem" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" },
  cardTitle: { display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "1.125rem", fontWeight: 700, color: "#1f2937" },
  titleBar: { width: "0.25rem", height: "1.5rem", background: "#6366f1", borderRadius: "9999px" },
  countBadge: { background: "#eef2ff", color: "#6366f1", padding: "0.375rem 0.875rem", borderRadius: "9999px", fontSize: "0.8125rem", fontWeight: 600 },
  recordsList: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  recordCard: { background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "0.75rem", padding: "1rem", overflow: "hidden" },
  recordTop: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" },
  recordLeft: { flex: 1 },
  recordSubject: { fontSize: "0.9375rem", fontWeight: 700, color: "#1f2937", marginBottom: "0.2rem" },
  recordMeta: { fontSize: "0.75rem", color: "#6b7280" },
  recordRight: { display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" },
  recordDate: { fontSize: "0.75rem", color: "#6b7280" },
  pctBadge: { padding: "0.25rem 0.625rem", borderRadius: "9999px", fontSize: "0.75rem", fontWeight: 700 },
  expandBtn: { padding: "0.375rem 0.75rem", background: "#eef2ff", color: "#6366f1", border: "none", borderRadius: "0.5rem", cursor: "pointer", fontWeight: 600, fontSize: "0.75rem" },
  deleteButton: { padding: "0.375rem 0.625rem", background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "0.5rem", cursor: "pointer", fontSize: "0.875rem" },
  absenteeSection: { marginTop: "0.875rem", paddingTop: "0.875rem", borderTop: "1px solid #e5e7eb" },
  absenteeTitle: { fontSize: "0.75rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.625rem" },
  noAbsentees: { fontSize: "0.875rem", color: "#16a34a", fontWeight: 500 },
  absenteeList: { display: "flex", flexWrap: "wrap", gap: "0.5rem" },
  absenteeChip: { display: "flex", alignItems: "center", gap: "0.375rem", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "9999px", padding: "0.25rem 0.5rem 0.25rem 0.75rem" },
  absenteeReg: { fontSize: "0.75rem", fontWeight: 700, color: "#dc2626", fontFamily: "monospace" },
  absenteeName: { fontSize: "0.75rem", color: "#6b7280" },
  removeBtn: { background: "#dc2626", color: "white", border: "none", borderRadius: "50%", width: "1.125rem", height: "1.125rem", cursor: "pointer", fontSize: "0.625rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 },
  emptyState: { textAlign: "center", padding: "3rem 1rem" },
  emptyIcon: { fontSize: "3rem", marginBottom: "0.75rem" },
  emptyText: { fontSize: "0.875rem", color: "#9ca3af" },
};

export default AdminAttendanceRecords;
