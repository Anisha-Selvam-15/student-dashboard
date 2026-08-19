import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { subscribeToAssignments } from "../services/assignmentService";
import PageContainer from "../components/PageContainer";
import Card from "../components/Card";

const typeConfig = {
  Assignment: { bg: "#eef2ff", color: "#6366f1", icon: "📚", label: "Assignment" },
  Seminar: { bg: "#fdf4ff", color: "#a855f7", icon: "🎤", label: "Seminar" },
  Homework: { bg: "#fff7ed", color: "#f97316", icon: "📝", label: "Homework" },
  Project: { bg: "#f0fdf4", color: "#16a34a", icon: "💻", label: "Project" },
};

function Assignments() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const unsubscribe = subscribeToAssignments((data) => {
      setRecords(Array.isArray(data) ? data : []);
    });
    return () => unsubscribe();
  }, []);

  const filteredRecords =
    filter === "All" ? records : records.filter((r) => r.type === filter);

  const sortedRecords = [...filteredRecords].sort(
    (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
  );

  const filters = ["All", "Assignment", "Seminar", "Homework", "Project"];

  return (
    <div style={styles.wrapper}>
      {/* Dark Header like Timetable */}
      <div style={styles.darkHeader}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIcon}>📚</div>
          <div>
            <div style={styles.headerTitle}>Academic Information</div>
            <div style={styles.headerSubtitle}>View only</div>
          </div>
        </div>
        <button onClick={() => navigate("/dashboard")} style={styles.headerBackButton}>
          ← Back
        </button>
      </div>

      <PageContainer
        title=""
        subtitle=""
      >

        <div style={styles.filterBar}>
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...styles.filterButton,
                background: filter === f ? "var(--primary)" : "white",
                color: filter === f ? "white" : "var(--text-secondary)",
                border: `1px solid ${filter === f ? "var(--primary)" : "var(--border-light)"}`,
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={styles.recordsGrid}>
          {sortedRecords.length > 0 ? (
            sortedRecords.map((record, index) => {
              const config = typeConfig[record.type] || typeConfig.Assignment;
              const dueDate = new Date(record.dueDate);
              const today = new Date();
              const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
              const isOverdue = daysLeft < 0;
              const isUrgent = daysLeft >= 0 && daysLeft <= 3;

              return (
                <Card key={index} style={styles.recordCard}>
                  <div style={styles.recordHeader}>
                    <div
                      style={{
                        ...styles.iconBox,
                        background: config.bg,
                      }}
                    >
                      <span style={{ fontSize: "1.75rem" }}>{config.icon}</span>
                    </div>
                    <span
                      style={{
                        ...styles.typeBadge,
                        background: config.bg,
                        color: config.color,
                      }}
                    >
                      {config.label}
                    </span>
                  </div>

                  <h3 style={styles.recordTitle}>{record.title}</h3>

                  <div style={styles.recordFooter}>
                    <div style={styles.dueDate}>
                      <span style={styles.dueDateLabel}>Due Date:</span>
                      <span style={styles.dueDateValue}>
                        {dueDate.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    {isOverdue ? (
                      <span style={styles.statusOverdue}>Overdue</span>
                    ) : isUrgent ? (
                      <span style={styles.statusUrgent}>
                        {daysLeft === 0 ? "Due Today" : `${daysLeft} days left`}
                      </span>
                    ) : (
                      <span style={styles.statusNormal}>
                        {daysLeft} days left
                      </span>
                    )}
                  </div>
                </Card>
              );
            })
          ) : (
            <Card style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <h3 style={styles.emptyTitle}>No Academic Records Found</h3>
              <p style={styles.emptyText}>
                {filter !== "All"
                  ? `No ${filter.toLowerCase()}s available.`
                  : "Academic records will appear here once added by admin."}
              </p>
            </Card>
          )}
        </div>
      </PageContainer>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    background: "var(--bg-secondary)",
  },
  darkHeader: {
    background: "linear-gradient(135deg,#1e293b,#0f172a)",
    padding: "0 2rem",
    height: "64px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  headerIcon: {
    width: "34px",
    height: "34px",
    borderRadius: "9px",
    background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },
  headerTitle: {
    color: "white",
    fontWeight: 700,
    fontSize: "15px",
  },
  headerSubtitle: {
    color: "#94a3b8",
    fontSize: "11px",
  },
  headerBackButton: {
    padding: "8px 18px",
    background: "rgba(255,255,255,0.1)",
    color: "white",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "13px",
  },
  filterBar: {
    display: "flex",
    gap: "0.75rem",
    marginBottom: "2rem",
    flexWrap: "wrap",
  },
  filterButton: {
    padding: "0.5rem 1.25rem",
    borderRadius: "9999px",
    fontSize: "0.875rem",
    fontWeight: 500,
    cursor: "pointer",
    transition: "all var(--transition-base)",
  },
  recordsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "1.5rem",
  },
  recordCard: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  recordHeader: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  iconBox: {
    width: "3.5rem",
    height: "3.5rem",
    borderRadius: "var(--radius-lg)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  typeBadge: {
    padding: "0.375rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  recordTitle: {
    fontSize: "1.125rem",
    fontWeight: 600,
    color: "var(--text-primary)",
    lineHeight: 1.4,
  },
  recordFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "1rem",
    borderTop: "1px solid var(--border-light)",
  },
  dueDate: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },
  dueDateLabel: {
    fontSize: "0.75rem",
    color: "var(--text-tertiary)",
    fontWeight: 500,
  },
  dueDateValue: {
    fontSize: "0.875rem",
    color: "var(--text-secondary)",
    fontWeight: 600,
  },
  statusOverdue: {
    background: "#fee2e2",
    color: "var(--error)",
    padding: "0.375rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  statusUrgent: {
    background: "#fef3c7",
    color: "var(--warning)",
    padding: "0.375rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  statusNormal: {
    background: "var(--bg-tertiary)",
    color: "var(--text-secondary)",
    padding: "0.375rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  emptyState: {
    gridColumn: "1 / -1",
    textAlign: "center",
    padding: "4rem 2rem",
  },
  emptyIcon: {
    fontSize: "4rem",
    marginBottom: "1rem",
  },
  emptyTitle: {
    fontSize: "1.25rem",
    fontWeight: 600,
    color: "var(--text-primary)",
    marginBottom: "0.5rem",
  },
  emptyText: {
    color: "var(--text-secondary)",
    fontSize: "0.9375rem",
  },
};

export default Assignments;
