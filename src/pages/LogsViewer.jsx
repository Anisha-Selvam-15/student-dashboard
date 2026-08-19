import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logger, LOG_LEVELS } from "../firebaseLogger";
import Card from "../components/Card";

function LogsViewer() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadLogs();
    
    if (autoRefresh) {
      const interval = setInterval(loadLogs, 2000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, filter]);

  const loadLogs = () => {
    const allLogs = logger.getLogs();
    if (filter === "ALL") {
      setLogs(allLogs);
    } else {
      setLogs(allLogs.filter(log => log.level === filter));
    }
  };

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear all logs?")) {
      logger.clearLogs();
      setLogs([]);
    }
  };

  const handleExportLogs = () => {
    logger.exportLogs();
  };

  const getLevelColor = (level) => {
    switch (level) {
      case LOG_LEVELS.SUCCESS: return { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" };
      case LOG_LEVELS.ERROR: return { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" };
      case LOG_LEVELS.WARNING: return { bg: "#fffbeb", color: "#f59e0b", border: "#fde68a" };
      case LOG_LEVELS.INFO: return { bg: "#eff6ff", color: "#3b82f6", border: "#bfdbfe" };
      default: return { bg: "#f9fafb", color: "#6b7280", border: "#e5e7eb" };
    }
  };

  const stats = {
    total: logs.length,
    errors: logger.getErrorCount(),
    success: logger.getSuccessCount()
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <div style={styles.iconBox}>📊</div>
            <div>
              <h1 style={styles.headerTitle}>Firebase Logs</h1>
              <p style={styles.headerSubtitle}>Monitor all Firebase operations</p>
            </div>
          </div>
          <button onClick={() => navigate(-1)} style={styles.backButton}>
            ← Back
          </button>
        </div>
      </div>

      <div style={styles.container}>
        {/* Stats */}
        <div style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <div style={styles.statIcon}>📝</div>
            <div style={styles.statValue}>{stats.total}</div>
            <div style={styles.statLabel}>Total Logs</div>
          </Card>
          <Card style={{ ...styles.statCard, borderLeft: "4px solid #16a34a" }}>
            <div style={styles.statIcon}>✅</div>
            <div style={{ ...styles.statValue, color: "#16a34a" }}>{stats.success}</div>
            <div style={styles.statLabel}>Success</div>
          </Card>
          <Card style={{ ...styles.statCard, borderLeft: "4px solid #dc2626" }}>
            <div style={styles.statIcon}>❌</div>
            <div style={{ ...styles.statValue, color: "#dc2626" }}>{stats.errors}</div>
            <div style={styles.statLabel}>Errors</div>
          </Card>
        </div>

        {/* Controls */}
        <Card style={styles.controlsCard}>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Filter:</label>
            {["ALL", LOG_LEVELS.SUCCESS, LOG_LEVELS.ERROR, LOG_LEVELS.WARNING, LOG_LEVELS.INFO].map(level => (
              <button
                key={level}
                onClick={() => setFilter(level)}
                style={{
                  ...styles.filterButton,
                  background: filter === level ? "#6366f1" : "white",
                  color: filter === level ? "white" : "#6b7280"
                }}
              >
                {level}
              </button>
            ))}
          </div>
          <div style={styles.actionGroup}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                style={styles.checkbox}
              />
              Auto-refresh (2s)
            </label>
            <button onClick={loadLogs} style={styles.refreshButton}>
              🔄 Refresh
            </button>
            <button onClick={handleExportLogs} style={styles.exportButton}>
              📥 Export
            </button>
            <button onClick={handleClearLogs} style={styles.clearButton}>
              🗑️ Clear
            </button>
          </div>
        </Card>

        {/* Logs List */}
        <Card style={styles.logsCard}>
          <div style={styles.logsHeader}>
            <h3 style={styles.logsTitle}>Activity Logs ({logs.length})</h3>
          </div>
          
          {logs.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <p style={styles.emptyText}>No logs found</p>
            </div>
          ) : (
            <div style={styles.logsList}>
              {logs.map((log, index) => {
                const colors = getLevelColor(log.level);
                return (
                  <div
                    key={index}
                    style={{
                      ...styles.logEntry,
                      background: colors.bg,
                      borderLeft: `4px solid ${colors.color}`
                    }}
                  >
                    <div style={styles.logHeader}>
                      <span style={{ ...styles.logLevel, color: colors.color }}>
                        {log.level}
                      </span>
                      <span style={styles.logTime}>
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div style={styles.logOperation}>{log.operation}</div>
                    <div style={styles.logMessage}>{log.message}</div>
                    {log.data && log.data !== "null" && (
                      <details style={styles.logDetails}>
                        <summary style={styles.logSummary}>View Details</summary>
                        <pre style={styles.logData}>{log.data}</pre>
                      </details>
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
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1rem",
  },
  statCard: {
    padding: "1.5rem",
    textAlign: "center",
    borderLeft: "4px solid #6366f1",
  },
  statIcon: {
    fontSize: "2rem",
    marginBottom: "0.5rem",
  },
  statValue: {
    fontSize: "2rem",
    fontWeight: 700,
    color: "#1f2937",
    marginBottom: "0.25rem",
  },
  statLabel: {
    fontSize: "0.875rem",
    color: "#6b7280",
  },
  controlsCard: {
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    flexWrap: "wrap",
  },
  filterLabel: {
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "#1f2937",
  },
  filterButton: {
    padding: "0.5rem 1rem",
    border: "1px solid #e5e7eb",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 500,
    transition: "all 0.2s",
  },
  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    flexWrap: "wrap",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    color: "#6b7280",
  },
  checkbox: {
    width: "1rem",
    height: "1rem",
    cursor: "pointer",
  },
  refreshButton: {
    padding: "0.5rem 1rem",
    background: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 600,
  },
  exportButton: {
    padding: "0.5rem 1rem",
    background: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 600,
  },
  clearButton: {
    padding: "0.5rem 1rem",
    background: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 600,
  },
  logsCard: {
    padding: "0",
    overflow: "hidden",
  },
  logsHeader: {
    padding: "1.25rem 1.5rem",
    borderBottom: "1px solid #e5e7eb",
  },
  logsTitle: {
    margin: 0,
    fontSize: "1rem",
    fontWeight: 700,
    color: "#1f2937",
  },
  logsList: {
    maxHeight: "600px",
    overflowY: "auto",
  },
  logEntry: {
    padding: "1rem 1.5rem",
    borderBottom: "1px solid #e5e7eb",
  },
  logHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.5rem",
  },
  logLevel: {
    fontSize: "0.75rem",
    fontWeight: 700,
    padding: "0.25rem 0.5rem",
    borderRadius: "0.25rem",
    background: "rgba(255,255,255,0.5)",
  },
  logTime: {
    fontSize: "0.75rem",
    color: "#6b7280",
  },
  logOperation: {
    fontSize: "0.875rem",
    fontWeight: 700,
    color: "#1f2937",
    marginBottom: "0.25rem",
  },
  logMessage: {
    fontSize: "0.8125rem",
    color: "#4b5563",
    marginBottom: "0.5rem",
  },
  logDetails: {
    marginTop: "0.5rem",
  },
  logSummary: {
    fontSize: "0.75rem",
    color: "#6366f1",
    cursor: "pointer",
    fontWeight: 600,
  },
  logData: {
    marginTop: "0.5rem",
    padding: "0.75rem",
    background: "rgba(0,0,0,0.05)",
    borderRadius: "0.25rem",
    fontSize: "0.6875rem",
    overflow: "auto",
    maxHeight: "200px",
  },
  emptyState: {
    padding: "4rem 2rem",
    textAlign: "center",
  },
  emptyIcon: {
    fontSize: "3rem",
    marginBottom: "1rem",
  },
  emptyText: {
    fontSize: "0.875rem",
    color: "#9ca3af",
  },
};

export default LogsViewer;
