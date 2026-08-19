import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { subscribeToAnnouncements } from "../services/announcementService";
import PageContainer from "../components/PageContainer";
import Card from "../components/Card";

function Announcements() {
  const navigate = useNavigate();
  const [notices, setNotices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAnnouncements((data) => {
      setNotices(Array.isArray(data) ? data : []);
    });
    return () => unsubscribe();
  }, []);

  const filteredNotices = notices.filter((notice) =>
    notice.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedNotices = [...filteredNotices].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <div style={styles.wrapper}>
      {/* Dark Header like Timetable */}
      <div style={styles.darkHeader}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIcon}>📢</div>
          <div>
            <div style={styles.headerTitle}>Announcements</div>
            <div style={styles.headerSubtitle}>View only</div>
          </div>
        </div>
        <button onClick={() => navigate("/dashboard")} style={styles.headerBackButton}>
          ← Back
        </button>
      </div>

      <PageContainer title="" subtitle="">
        <div style={styles.searchBar}>
          <input
            type="text"
            placeholder="🔍 Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.noticesGrid}>
          {sortedNotices.length > 0 ? (
            sortedNotices.map((notice, index) => (
              <Card key={index} style={styles.noticeCard}>
                <div style={styles.noticeHeader}>
                  <div style={styles.iconWrapper}>
                    <span style={styles.icon}>📢</span>
                  </div>
                  <span style={styles.badge}>Announcement</span>
                </div>
                <h3 style={styles.noticeTitle}>{notice.message}</h3>
                <div style={styles.noticeFooter}>
                  <span style={styles.date}>
                    📅 {new Date(notice.date).toLocaleDateString("en-US", {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </Card>
            ))
          ) : (
            <Card style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <h3 style={styles.emptyTitle}>No Announcements Found</h3>
              <p style={styles.emptyText}>
                {searchTerm
                  ? "No announcements match your search."
                  : "Announcements from admin will appear here."}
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
  searchBar: {
    marginBottom: "2rem",
  },
  searchInput: {
    width: "100%",
    maxWidth: "32rem",
    padding: "0.75rem 1rem",
    border: "1px solid var(--border-light)",
    borderRadius: "var(--radius-lg)",
    fontSize: "0.9375rem",
    background: "white",
    transition: "all var(--transition-base)",
  },
  noticesGrid: {
    display: "grid",
    gap: "1.5rem",
  },
  noticeCard: {
    borderLeft: "4px solid var(--primary)",
  },
  noticeHeader: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1rem",
  },
  iconWrapper: {
    width: "3rem",
    height: "3rem",
    borderRadius: "var(--radius-lg)",
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: "1.5rem",
  },
  badge: {
    background: "var(--secondary)",
    color: "var(--primary)",
    padding: "0.375rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  noticeTitle: {
    fontSize: "1.125rem",
    fontWeight: 600,
    color: "var(--text-primary)",
    marginBottom: "1rem",
    lineHeight: 1.5,
  },
  noticeFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "1rem",
    borderTop: "1px solid var(--border-light)",
  },
  date: {
    fontSize: "0.875rem",
    color: "var(--text-secondary)",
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

export default Announcements;
