import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getAllStudents } from "../services/studentService";
import { getAllAnnouncements } from "../services/announcementService";
import { getAllAssignments } from "../services/assignmentService";
import { getAllAttendanceSessions } from "../services/attendanceService";
import AdminNavbar from "../components/AdminNavbar";
import PageContainer from "../components/PageContainer";

function AdminDashboard() {
  const navigate = useNavigate();
  const [hover, setHover] = useState(null);
  const [stats, setStats] = useState({
    students: [],
    announcements: [],
    academicRecords: [],
    attendanceSessions: [],
  });

  useEffect(() => {
    async function load() {
      const [studentsRes, announcementsRes, academicRes, attendanceRes] = await Promise.all([
        getAllStudents(),
        getAllAnnouncements(),
        getAllAssignments(),
        getAllAttendanceSessions()
      ]);
      
      setStats({
        students: studentsRes.success ? studentsRes.students : [],
        announcements: announcementsRes.success ? announcementsRes.announcements : [],
        academicRecords: academicRes.success ? academicRes.assignments : [],
        attendanceSessions: attendanceRes.success ? attendanceRes.sessions : []
      });
    }
    load();
  }, []);

  const { students, announcements, academicRecords, attendanceSessions } = stats;
  const pending = students.filter((s) => s.status === "pending").length;
  const approved = students.filter((s) => s.status === "approved").length;
  const rejected = students.filter((s) => s.status === "rejected").length;

  const quickActions = [
    {
      icon: "📚",
      label: "Academic",
      desc: "Manage assignments, seminars & projects",
      path: "/admin/academic",
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      shadow: "rgba(245,87,108,0.4)",
    },
    {
      icon: "📊",
      label: "Attendance",
      desc: "Track & mark attendance",
      path: "/admin/attendance",
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      shadow: "rgba(79,172,254,0.4)",
    },
    {
      icon: "📅",
      label: "Timetable",
      desc: "Manage class schedules",
      path: "/admin/timetable",
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      shadow: "rgba(67,233,123,0.4)",
    },
    {
      icon: "📢",
      label: "Notices",
      desc: "Post announcements",
      path: "/admin/notices",
      gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
      shadow: "rgba(250,112,154,0.4)",
    },
  ];

  const miniStats = [
    {
      icon: "👥",
      value: students.length,
      label: "Total Students",
      color: "#6366f1",
      bg: "#eef2ff",
    },
    {
      icon: "⏳",
      value: pending,
      label: "Pending",
      color: "#f59e0b",
      bg: "#fffbeb",
    },
    {
      icon: "✅",
      value: approved,
      label: "Approved",
      color: "#16a34a",
      bg: "#f0fdf4",
    },
    {
      icon: "❌",
      value: rejected,
      label: "Rejected",
      color: "#dc2626",
      bg: "#fef2f2",
    },
  ];

  const currentAdmin = JSON.parse(localStorage.getItem("currentAdmin")) || {};
  const adminName = currentAdmin.name || "Administrator";

  return (
    <div style={styles.wrapper}>
      <AdminNavbar adminName={adminName} currentPage="dashboard" />
      <div style={styles.content}>
        {/* Welcome Banner */}
        <div style={styles.welcomeBanner}>
          <div style={styles.decorCircle1} />
          <div style={styles.decorCircle2} />
          <div style={styles.welcomeContent}>
            <p style={styles.welcomeGreeting}>Good Day,</p>
            <h2 style={styles.welcomeTitle}>Welcome Admin! 👋</h2>
            <p style={styles.welcomeText}>
              You have <strong style={styles.highlight}>{pending} pending</strong> approvals and{" "}
              <strong style={styles.highlight}>{announcements.length} announcements</strong> posted.
            </p>
            <button onClick={() => navigate("/admin/students")} style={styles.welcomeButton}>
              Review Students →
            </button>
          </div>
        </div>

        {/* Mini Stats Grid 2x2 */}
        <div style={styles.miniStatsContainer}>
          <div style={styles.sectionHeader}>
            <div style={styles.accentBar} />
            <h3 style={styles.sectionTitle}>Overview Statistics</h3>
          </div>
          <div style={styles.miniStatsGrid}>
            {miniStats.map((stat, i) => (
              <div
                key={i}
                style={{
                  ...styles.statCard,
                  background: stat.bg,
                  borderLeft: `4px solid ${stat.color}`,
                }}
              >
                <div style={styles.statIcon}>{stat.icon}</div>
                <div style={{ ...styles.statValue, color: stat.color }}>{stat.value}</div>
                <div style={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={styles.quickActionsContainer}>
          <div style={styles.sectionHeader}>
            <div style={styles.accentBar} />
            <h3 style={styles.sectionTitle}>Quick Actions</h3>
          </div>

          <div style={styles.actionsGrid}>
            {quickActions.map((action) => {
              const isHovered = hover === action.path;
              return (
                <div
                  key={action.path}
                  onClick={() => navigate(action.path)}
                  onMouseEnter={() => setHover(action.path)}
                  onMouseLeave={() => setHover(null)}
                  style={{
                    ...styles.actionCard,
                    background: isHovered ? action.gradient : "#f8fafc",
                    boxShadow: isHovered
                      ? `0 10px 28px ${action.shadow}`
                      : "0 2px 6px rgba(0,0,0,0.04)",
                    transform: isHovered ? "translateX(6px)" : "translateX(0)",
                    color: isHovered ? "white" : "#1e293b",
                  }}
                >
                  <div
                    style={{
                      ...styles.actionIconBox,
                      background: isHovered ? "rgba(255,255,255,0.2)" : "white",
                      boxShadow: isHovered
                        ? "0 4px 12px rgba(0,0,0,0.15)"
                        : "0 2px 8px rgba(0,0,0,0.07)",
                    }}
                  >
                    {action.icon}
                  </div>
                  <div style={styles.actionContent}>
                    <div style={styles.actionLabel}>{action.label}</div>
                    <div
                      style={{
                        ...styles.actionDesc,
                        opacity: isHovered ? 0.85 : 0.5,
                      }}
                    >
                      {action.desc}
                    </div>
                  </div>
                  <div
                    style={{
                      ...styles.actionArrow,
                      opacity: isHovered ? 1 : 0.3,
                      transform: isHovered ? "translateX(3px)" : "none",
                    }}
                  >
                    →
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    background: "#f1f5f9",
  },
  content: {
    padding: "2rem 2.25rem",
    maxWidth: "1280px",
    margin: "0 auto",
  },
  welcomeBanner: {
    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    borderRadius: "1.25rem",
    padding: "1.75rem 2rem",
    marginBottom: "2rem",
    color: "white",
    position: "relative",
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(99,102,241,0.35)",
  },
  decorCircle1: {
    position: "absolute",
    top: "-1.875rem",
    right: "-1.875rem",
    width: "8.125rem",
    height: "8.125rem",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.08)",
  },
  decorCircle2: {
    position: "absolute",
    bottom: "-1.25rem",
    right: "3.75rem",
    width: "5rem",
    height: "5rem",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.06)",
  },
  welcomeContent: {
    position: "relative",
    zIndex: 1,
  },
  welcomeGreeting: {
    margin: "0 0 0.25rem",
    fontSize: "0.8125rem",
    color: "rgba(255,255,255,0.7)",
  },
  welcomeTitle: {
    margin: "0 0 0.625rem",
    fontSize: "1.625rem",
    fontWeight: 800,
  },
  welcomeText: {
    margin: "0 0 1.25rem",
    fontSize: "0.8125rem",
    color: "rgba(255,255,255,0.75)",
    lineHeight: 1.6,
  },
  highlight: {
    color: "#fde68a",
  },
  welcomeButton: {
    background: "rgba(255,255,255,0.15)",
    color: "white",
    border: "1px solid rgba(255,255,255,0.25)",
    padding: "0.5rem 1.125rem",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "0.8125rem",
    transition: "all 0.2s ease",
  },
  miniStatsContainer: {
    marginBottom: "2rem",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
    marginBottom: "1rem",
  },
  accentBar: {
    width: "0.25rem",
    height: "1.375rem",
    background: "linear-gradient(#6366f1, #8b5cf6)",
    borderRadius: "9999px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.0625rem",
    fontWeight: 700,
    color: "#1e293b",
  },
  miniStatsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "0.875rem",
  },
  statCard: {
    background: "white",
    borderRadius: "1rem",
    padding: "1.125rem 1.25rem",
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  },
  statIcon: {
    fontSize: "1.375rem",
    marginBottom: "0.375rem",
  },
  statValue: {
    fontSize: "1.625rem",
    fontWeight: 800,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: "0.75rem",
    color: "#64748b",
    marginTop: "0.25rem",
    fontWeight: 500,
  },
  quickActionsContainer: {
    marginBottom: "2rem",
  },
  actionsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "0.875rem",
  },
  actionCard: {
    borderRadius: "1rem",
    padding: "1.125rem 1.375rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    border: "1.5px solid #e2e8f0",
    transition: "all 0.25s cubic-bezier(0.34,1.56,0.64,1)",
  },
  actionIconBox: {
    width: "3rem",
    height: "3rem",
    borderRadius: "0.875rem",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.5rem",
    transition: "all 0.25s",
    border: "1px solid #f1f5f9",
  },
  actionContent: {
    flex: 1,
  },
  actionLabel: {
    fontWeight: 700,
    fontSize: "0.9375rem",
    marginBottom: "0.1875rem",
  },
  actionDesc: {
    fontSize: "0.75rem",
  },
  actionArrow: {
    fontSize: "1.125rem",
    transition: "all 0.25s",
  },
};

export default AdminDashboard;
