import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createAssignment, getAllAssignments, deleteAssignment } from "../services/assignmentService";
import Card from "../components/Card";

const typeColors = {
  Assignment: { bg: "#eef2ff", color: "#6366f1" },
  Seminar: { bg: "#fdf4ff", color: "#a855f7" },
  Homework: { bg: "#fff7ed", color: "#f97316" },
  Project: { bg: "#f0fdf4", color: "#16a34a" },
};

function AdminAcademic() {
  const navigate = useNavigate();
  const [type, setType] = useState("Assignment");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [records, setRecords] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    loadRecords();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const loadRecords = async () => {
    const result = await getAllAssignments();
    if (result.success) {
      setRecords(result.assignments);
    }
  };

  const addRecord = async () => {
    if (!title.trim() || !dueDate) {
      alert("Please fill all fields.");
      return;
    }
    const result = await createAssignment({ type, title, dueDate });
    if (result.success) {
      setTitle("");
      setDueDate("");
      loadRecords();
    }
  };

  const deleteRecord = async (id) => {
    const result = await deleteAssignment(id);
    if (result.success) {
      loadRecords();
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <div style={styles.iconBox}>📚</div>
            <div>
              <h1 style={styles.headerTitle}>Academic Management</h1>
              <p style={styles.headerSubtitle}>Manage assignments, seminars & projects</p>
            </div>
          </div>
          <button onClick={() => navigate("/admin-dashboard")} style={styles.backButton}>
            ← Back
          </button>
        </div>
      </div>

      <div style={styles.container}>
        <Card style={styles.mainCard}>
          <div style={styles.cardTitle}>
            <div style={styles.titleBar} />
            Add New Record
          </div>

          <div style={{
            ...styles.formGrid,
            gridTemplateColumns: isMobile ? "1fr" : "1fr 2fr 1.5fr",
          }}>
            <div style={styles.formCol}>
              <label style={styles.label}>TYPE</label>
              <select value={type} onChange={(e) => setType(e.target.value)} style={styles.select}>
                <option>Assignment</option>
                <option>Seminar</option>
                <option>Homework</option>
                <option>Project</option>
              </select>
            </div>
            <div style={styles.formCol}>
              <label style={styles.label}>TITLE</label>
              <input
                type="text"
                placeholder="Enter title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={styles.input}
              />
            </div>
            <div style={styles.formCol}>
              <label style={styles.label}>DUE DATE</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <button onClick={addRecord} style={styles.submitButton}>
            + Add Record
          </button>
        </Card>

        <Card style={styles.mainCard}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <div style={styles.titleBar} />
              Academic Records
            </div>
            <span style={styles.countBadge}>{records.length}</span>
          </div>

          {records.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <p style={styles.emptyText}>No records yet. Add one above.</p>
            </div>
          ) : (
            <div style={styles.recordsList}>
              {records.map((r) => {
                const tc = typeColors[r.type] || typeColors.Assignment;
                return (
                  <div key={r.id} style={styles.recordCard}>
                    <div style={styles.recordLeft}>
                      <span style={{ ...styles.typeBadge, background: tc.bg, color: tc.color }}>
                        {r.type}
                      </span>
                      <div style={styles.recordContent}>
                        <div style={styles.recordTitle}>{r.title}</div>
                        <div style={styles.recordDue}>Due: {new Date(r.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
                      </div>
                    </div>
                    <button onClick={() => deleteRecord(r.id)} style={styles.deleteButton}>
                      Delete
                    </button>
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
    marginBottom: "1.5rem",
  },
  titleBar: {
    width: "0.25rem",
    height: "1.5rem",
    background: "#6366f1",
    borderRadius: "9999px",
  },
  countBadge: {
    background: "#eef2ff",
    color: "#6366f1",
    padding: "0.375rem 0.875rem",
    borderRadius: "9999px",
    fontSize: "0.8125rem",
    fontWeight: 600,
  },
  formGrid: {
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
  submitButton: {
    width: "100%",
    padding: "0.75rem",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "0.625rem",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: "0.9375rem",
    boxShadow: "0 4px 14px rgba(99,102,241,0.3)",
  },
  recordsList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  recordCard: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem",
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: "0.625rem",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  recordLeft: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    flex: 1,
  },
  typeBadge: {
    padding: "0.375rem 0.875rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  recordContent: {
    flex: 1,
  },
  recordTitle: {
    fontSize: "0.9375rem",
    fontWeight: 600,
    color: "#1f2937",
    marginBottom: "0.25rem",
  },
  recordDue: {
    fontSize: "0.75rem",
    color: "#6b7280",
  },
  deleteButton: {
    padding: "0.5rem 1rem",
    background: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.8125rem",
  },
  emptyState: {
    textAlign: "center",
    padding: "3rem 1rem",
  },
  emptyIcon: {
    fontSize: "3rem",
    marginBottom: "0.75rem",
  },
  emptyText: {
    fontSize: "0.875rem",
    color: "#9ca3af",
  },
};

export default AdminAcademic;
