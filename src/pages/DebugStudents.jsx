import { useState, useEffect } from "react";
import { getAllStudents } from "../services/studentService";

function DebugStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    const result = await getAllStudents();
    if (result.success) {
      setStudents(result.students);
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <h1>Debug: All Students in Database</h1>
      <button onClick={loadStudents} style={styles.refreshBtn}>
        🔄 Refresh
      </button>
      
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <p><strong>Total Students:</strong> {students.length}</p>
          
          <div style={styles.table}>
            <table style={styles.tableEl}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>User ID</th>
                  <th>Status</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.fullName || "N/A"}</td>
                    <td>{student.email || "N/A"}</td>
                    <td style={styles.userId}>{student.userId || "MISSING!"}</td>
                    <td>
                      <span style={styles.statusBadge(student.status)}>
                        {student.status || "undefined"}
                      </span>
                    </td>
                    <td>{student.role || "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={styles.raw}>
            <h3>Raw JSON Data:</h3>
            <pre>{JSON.stringify(students, null, 2)}</pre>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "1400px",
    margin: "0 auto",
  },
  refreshBtn: {
    padding: "0.75rem 1.5rem",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    marginBottom: "1rem",
    fontWeight: 600,
  },
  table: {
    overflowX: "auto",
    marginTop: "1rem",
  },
  tableEl: {
    width: "100%",
    borderCollapse: "collapse",
    background: "white",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  userId: {
    fontFamily: "monospace",
    fontSize: "0.875rem",
    background: "#f3f4f6",
    padding: "0.25rem 0.5rem",
    borderRadius: "0.25rem",
  },
  statusBadge: (status) => {
    const colors = {
      approved: { bg: "#dcfce7", color: "#16a34a" },
      pending: { bg: "#fef9c3", color: "#b45309" },
      rejected: { bg: "#fee2e2", color: "#dc2626" },
    };
    const c = colors[status] || { bg: "#f3f4f6", color: "#6b7280" };
    return {
      background: c.bg,
      color: c.color,
      padding: "0.25rem 0.75rem",
      borderRadius: "9999px",
      fontWeight: 600,
      fontSize: "0.75rem",
      display: "inline-block",
    };
  },
  raw: {
    marginTop: "2rem",
    background: "#1f2937",
    color: "#f3f4f6",
    padding: "1rem",
    borderRadius: "0.5rem",
    overflow: "auto",
  },
};

// Add CSS for table
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  table th, table td {
    padding: 0.75rem;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
  }
  table th {
    background: #f9fafb;
    font-weight: 600;
    color: #1f2937;
  }
  table tr:hover {
    background: #f9fafb;
  }
`;
document.head.appendChild(styleSheet);

export default DebugStudents;
