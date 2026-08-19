import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllStudents, updateStudent, deleteStudent as deleteStudentService } from "../services/studentService";
import AdminNavbar from "../components/AdminNavbar";
import PageContainer from "../components/PageContainer";
import Card from "../components/Card";

function ViewStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [filter, setFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("approvals");
  const [editingReg, setEditingReg] = useState({});
  const [contextMenu, setContextMenu] = useState(null); // { studentId, x, y }
  const longPressTimer = useState(null);

  const handleLongPressStart = (e, studentId) => {
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    longPressTimer[0] = setTimeout(() => {
      setContextMenu({ studentId, x, y });
    }, 600);
  };

  const handleLongPressEnd = () => {
    clearTimeout(longPressTimer[0]);
  };

  const closeContextMenu = () => setContextMenu(null);

  useEffect(() => {
    console.log('ViewStudents component mounted');
    loadStudents();
  }, []);

  const loadStudents = async () => {
    const result = await getAllStudents();
    if (result.success && result.students) {
      setStudents(result.students);
    } else {
      console.error('Failed to load students:', result.error);
      alert('Error loading students: ' + result.error);
    }
  };

  const updateStatus = async (studentId, status) => {
    const result = await updateStudent(studentId, { status });
    if (result.success) {
      loadStudents();
    }
  };

  const deleteStudent = async (studentId) => {
    closeContextMenu();
    if (!window.confirm("Remove this student?")) return;
    const result = await deleteStudentService(studentId);
    if (result.success) loadStudents();
  };

  const saveRegNo = async (studentId, regVal) => {
    if (!regVal || !regVal.trim()) {
      alert("Enter a register number.");
      return;
    }
    const result = await updateStudent(studentId, { registerNumber: regVal.trim().toUpperCase() });
    if (result.success) {
      loadStudents();
      setEditingReg((prev) => {
        const n = { ...prev };
        delete n[studentId];
        return n;
      });
    }
  };

  const filtered =
    filter === "all" ? students : students.filter((s) => (s.status || "pending") === filter);
  const classList = students
    .filter((s) => s.status === "approved")
    .sort((a, b) => {
      const regA = (a.registerNumber || "").toUpperCase();
      const regB = (b.registerNumber || "").toUpperCase();
      if (!regA && !regB) return (a.fullName || "").localeCompare(b.fullName || "");
      if (!regA) return 1;
      if (!regB) return -1;
      return regA.localeCompare(regB);
    });

  const counts = {
    all: students.length,
    pending: students.filter((s) => (s.status || "pending") === "pending").length,
    approved: classList.length,
    rejected: students.filter((s) => s.status === "rejected").length,
  };

  const currentAdmin = JSON.parse(localStorage.getItem("currentAdmin")) || {};
  const adminName = currentAdmin.name || "Administrator";

  return (
    <div style={styles.wrapper} onClick={closeContextMenu}>
      <AdminNavbar adminName={adminName} currentPage="students" />
      <PageContainer title="Student Management" subtitle="Approve students and manage class list">
        {/* Tabs */}
        <div style={styles.tabs}>
          {[
            ["approvals", `✅ Approvals (${counts.pending})`],
            ["classList", `📋 Class List (${classList.length})`],
          ].map(([t, l]) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                ...styles.tab,
                color: activeTab === t ? "var(--primary)" : "var(--text-secondary)",
                borderBottom:
                  activeTab === t ? "3px solid var(--primary)" : "3px solid transparent",
              }}
            >
              {l}
            </button>
          ))}
        </div>

        {/* APPROVALS TAB */}
        {activeTab === "approvals" && (
          <>
            <div style={styles.filterBar}>
              {[
                ["all", "All", "#6366f1"],
                ["pending", "Pending", "#f59e0b"],
                ["approved", "Approved", "#16a34a"],
                ["rejected", "Rejected", "#dc2626"],
              ].map(([k, l, c]) => (
                <button
                  key={k}
                  onClick={() => setFilter(k)}
                  style={{
                    ...styles.filterButton,
                    background: filter === k ? c : "white",
                    color: filter === k ? "white" : "var(--text-secondary)",
                    boxShadow:
                      filter === k ? `0 4px 12px ${c}55` : "var(--shadow-sm)",
                  }}
                >
                  {l} ({counts[k]})
                </button>
              ))}
            </div>

            <div style={styles.studentsList}>
              {filtered.length > 0 ? (
                filtered.map((student, index) => (
                  <Card key={student.id} style={styles.approvedCard}>
                    <div style={styles.approvedRow}>
                      <div style={styles.studentInfo}>
                        <div style={styles.avatar}>
                          {student.fullName?.[0]?.toUpperCase() || "S"}
                        </div>
                        <div style={styles.studentDetails}>
                          <div style={styles.studentName}>{student.fullName}</div>
                          <div style={styles.studentEmail}>{student.email}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                        {student.status !== "approved" && student.status !== "rejected" && (
                          <>
                            <button onClick={() => updateStatus(student.id, "approved")} style={styles.approveButton}>✓ Approve</button>
                            <button onClick={() => updateStatus(student.id, "rejected")} style={styles.rejectButton}>✕ Reject</button>
                          </>
                        )}
                        <div style={styles.statusBadge(student.status || "pending")}>
                          {getStatusLabel(student.status || "pending")}
                        </div>
                        <button onClick={() => deleteStudent(student.id)} style={styles.removeIcon} title="Remove">🗑️</button>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <Card style={styles.emptyState}>
                  <div style={styles.emptyIcon}>👥</div>
                  <h3 style={styles.emptyTitle}>No Students Found</h3>
                  <p style={styles.emptyText}>
                    {filter === "all"
                      ? "No students registered yet."
                      : `No ${filter} students.`}
                  </p>
                </Card>
              )}
            </div>
          </>
        )}

        {/* CLASS LIST TAB */}
        {activeTab === "classList" && (
          <>
            {classList.length > 0 ? (
              <div style={styles.studentsList}>
                {classList.map((student) => {
                  const isEditing = editingReg.hasOwnProperty(student.id);
                  const hasReg = !!student.registerNumber;
                  return (
                  <Card key={student.id} style={styles.approvedCard}>
                      {/* Name + Approved + Delete in one row */}
                      <div style={styles.approvedRow}>
                        <div style={styles.studentInfo}>
                          <div style={styles.avatar}>
                            {student.fullName?.[0]?.toUpperCase() || "S"}
                          </div>
                          <div style={styles.studentDetails}>
                            <div style={styles.studentName}>{student.fullName}</div>
                            <div style={styles.studentEmail}>{student.email}</div>
                            <div style={styles.studentEmail}>
                              {hasReg ? (
                                isEditing ? (
                                  <span style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center", marginTop: "0.2rem" }}>
                                    <input
                                      autoFocus
                                      placeholder="e.g. 727824TUIT015"
                                      value={editingReg[student.id] || ""}
                                      onChange={(e) => setEditingReg((prev) => ({ ...prev, [student.id]: e.target.value }))}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") saveRegNo(student.id, editingReg[student.id]);
                                        if (e.key === "Escape") setEditingReg((prev) => { const n = { ...prev }; delete n[student.id]; return n; });
                                      }}
                                      style={{ ...styles.regNoInput, padding: "0.2rem 0.5rem", fontSize: "0.8125rem" }}
                                    />
                                    <button onClick={() => saveRegNo(student.id, editingReg[student.id])} style={styles.saveButton}>Save</button>
                                    <button onClick={() => setEditingReg((prev) => { const n = { ...prev }; delete n[student.id]; return n; })} style={styles.cancelButton}>✕</button>
                                  </span>
                                ) : (
                                  <span style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}>
                                    <span>{student.registerNumber}</span>
                                    <button onClick={() => setEditingReg((prev) => ({ ...prev, [student.id]: student.registerNumber }))} style={styles.inlineEditBtn}>✏️</button>
                                  </span>
                                )
                              ) : (
                                <button onClick={() => setEditingReg((prev) => ({ ...prev, [student.id]: "" }))} style={styles.inlineAssignBtn}>⚠️ Assign Reg No</button>
                              )}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                          <div style={styles.approvedBadge}>✓ Approved</div>
                          <button onClick={() => deleteStudent(student.id)} style={styles.removeIcon} title="Remove">🗑️</button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card style={styles.emptyState}>
                <div style={styles.emptyIcon}>👤</div>
                <h3 style={styles.emptyTitle}>No Approved Students Yet</h3>
                <p style={styles.emptyText}>Go to the Approvals tab and approve students.</p>
              </Card>
            )}
          </>
        )}
      </PageContainer>
    </div>
  );
}

function getStatusLabel(status) {
  const labels = {
    approved: "Approved",
    pending: "Pending",
    rejected: "Rejected",
  };
  return labels[status] || "Pending";
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    background: "var(--bg-secondary)",
  },
  tabs: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "2rem",
    borderBottom: "1px solid var(--border-light)",
    background: "white",
    borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
    padding: "0 1rem",
  },
  tab: {
    padding: "1rem 1.5rem",
    border: "none",
    background: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
    transition: "all var(--transition-base)",
  },
  filterBar: {
    display: "flex",
    gap: "0.75rem",
    marginBottom: "1.5rem",
    flexWrap: "wrap",
  },
  filterButton: {
    padding: "0.625rem 1.25rem",
    borderRadius: "var(--radius-lg)",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.8125rem",
    transition: "all var(--transition-base)",
  },
  studentsList: {
    display: "grid",
    gap: "1rem",
  },
  approvedCard: {
    padding: "1.25rem",
    cursor: "context-menu",
    userSelect: "none",
  },
  approvedRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "0.75rem",
  },
  approvedBadge: {
    background: "#dcfce7",
    color: "#16a34a",
    padding: "0.375rem 0.875rem",
    borderRadius: "9999px",
    fontWeight: 700,
    fontSize: "0.8125rem",
    whiteSpace: "nowrap",
  },
  removeIcon: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "1rem",
    padding: "0.25rem",
    opacity: 0.6,
  },
  inlineEditBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "0.75rem",
    padding: "0",
    opacity: 0.6,
  },
  inlineAssignBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "0.8125rem",
    color: "#b45309",
    padding: "0",
    fontWeight: 500,
  },
  contextMenu: {
    position: "fixed",
    background: "white",
    borderRadius: "0.5rem",
    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    zIndex: 1000,
    overflow: "hidden",
    minWidth: "160px",
  },
  contextDelete: {
    width: "100%",
    padding: "0.875rem 1.25rem",
    background: "white",
    color: "#dc2626",
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.9rem",
    textAlign: "left",
  },
  studentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1rem",
    gap: "1rem",
    flexWrap: "wrap",
  },
  studentInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    flex: 1,
    minWidth: "200px",
  },
  avatar: {
    width: "3rem",
    height: "3rem",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: 700,
    fontSize: "1.125rem",
    flexShrink: 0,
  },
  studentDetails: {
    flex: 1,
    minWidth: 0,
  },
  studentName: {
    fontWeight: 600,
    color: "var(--text-primary)",
    fontSize: "1rem",
    marginBottom: "0.25rem",
  },
  studentEmail: {
    color: "var(--text-secondary)",
    fontSize: "0.8125rem",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  statusBadge: (status) => {
    const colors = {
      approved: { bg: "#dcfce7", color: "#16a34a" },
      pending: { bg: "#fef9c3", color: "#b45309" },
      rejected: { bg: "#fee2e2", color: "#dc2626" },
    };
    const c = colors[status] || colors.pending;
    return {
      background: c.bg,
      color: c.color,
      padding: "0.375rem 0.75rem",
      borderRadius: "9999px",
      fontWeight: 600,
      fontSize: "0.75rem",
      whiteSpace: "nowrap",
    };
  },
  actionButtons: {
    display: "flex",
    gap: "0.5rem",
    flexWrap: "wrap",
  },
  approveButton: {
    flex: 1,
    minWidth: "100px",
    padding: "0.625rem 1rem",
    background: "#16a34a",
    color: "white",
    border: "none",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
    transition: "all var(--transition-base)",
  },
  rejectButton: {
    flex: 1,
    minWidth: "100px",
    padding: "0.625rem 1rem",
    background: "var(--error)",
    color: "white",
    border: "none",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
    transition: "all var(--transition-base)",
  },
  deleteButton: {
    padding: "0.625rem 1rem",
    background: "var(--gray-200)",
    color: "var(--text-secondary)",
    border: "none",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
    transition: "all var(--transition-base)",
  },
  regNoSection: {
    marginTop: "1rem",
    paddingTop: "1rem",
    borderTop: "1px solid var(--border-light)",
  },
  regNoLabel: {
    fontSize: "0.8125rem",
    color: "var(--text-secondary)",
    fontWeight: 500,
    marginBottom: "0.5rem",
  },
  regNoEdit: {
    display: "flex",
    gap: "0.5rem",
    flexWrap: "wrap",
  },
  regNoInput: {
    flex: 1,
    minWidth: "150px",
    padding: "0.625rem 0.75rem",
    border: "2px solid var(--primary)",
    borderRadius: "var(--radius-md)",
    fontSize: "0.875rem",
    fontFamily: "monospace",
  },
  saveButton: {
    padding: "0.625rem 1rem",
    background: "var(--success)",
    color: "white",
    border: "none",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
  },
  cancelButton: {
    padding: "0.625rem 1rem",
    background: "var(--gray-200)",
    color: "var(--text-secondary)",
    border: "none",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
  },
  regNoDisplay: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    flexWrap: "wrap",
  },
  regNoValue: {
    fontFamily: "monospace",
    background: "#eef2ff",
    color: "var(--primary)",
    padding: "0.5rem 0.75rem",
    borderRadius: "var(--radius-md)",
    fontSize: "0.875rem",
    fontWeight: 600,
  },
  editButton: {
    padding: "0.5rem 0.75rem",
    background: "var(--gray-200)",
    color: "var(--text-secondary)",
    border: "none",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 600,
  },
  assignButton: {
    padding: "0.625rem 1rem",
    background: "#fffbeb",
    color: "#b45309",
    border: "1px dashed #fde68a",
    borderRadius: "var(--radius-md)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.875rem",
  },
  emptyState: {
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

export default ViewStudents;
