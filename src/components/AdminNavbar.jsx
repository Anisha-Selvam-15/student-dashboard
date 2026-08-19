import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminNavbar({ adminName = "Administrator", currentPage }) {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const initials = adminName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "AD";

  return (
    <nav style={styles.nav}>
      <div style={styles.navContainer}>
        <div style={styles.brand} onClick={() => navigate("/admin-dashboard")}>
          <div style={styles.logo}>👨💼</div>
          <div>
            <div style={styles.brandName}>Admin Portal</div>
            <div style={styles.brandSubtext}>Management Dashboard</div>
          </div>
        </div>

        <div style={styles.profileSection}>
          <div style={styles.profileButton} onClick={() => setShowMenu(!showMenu)}>
            <div style={styles.avatar}>
              <span style={styles.avatarText}>{initials}</span>
            </div>
            <div style={styles.profileInfo}>
              <div style={styles.profileName}>{adminName}</div>
              <div style={styles.profileRole}>Administrator</div>
            </div>
            <span style={styles.chevron}>▾</span>
          </div>

          {showMenu && (
            <>
              <div style={styles.overlay} onClick={() => setShowMenu(false)} />
              <div style={styles.dropdown}>
                <div style={styles.dropdownHeader}>
                  <div style={styles.dropdownAvatar}>
                    <span style={styles.dropdownAvatarText}>{initials}</span>
                  </div>
                  <div>
                    <div style={styles.dropdownName}>{adminName}</div>
                    <div style={styles.dropdownRole}>Administrator</div>
                  </div>
                </div>
                <div style={styles.dropdownDivider} />
                {currentPage === "dashboard" ? (
                  <div
                    style={styles.dropdownItem}
                    onClick={() => {
                      navigate("/admin/students");
                      setShowMenu(false);
                    }}
                  >
                    <span>👥</span> View Students
                  </div>
                ) : (
                  <div
                    style={styles.dropdownItem}
                    onClick={() => {
                      navigate("/admin-dashboard");
                      setShowMenu(false);
                    }}
                  >
                    <span>🏠</span> Dashboard
                  </div>
                )}
                <div style={styles.dropdownDivider} />
                <div
                  style={{ ...styles.dropdownItem, color: "var(--error)" }}
                  onClick={() => {
                    localStorage.removeItem("adminLoggedIn");
                    navigate("/admin-login");
                  }}
                >
                  <span>🚪</span> Logout
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: "#1e293b",
    borderBottom: "1px solid #334155",
    position: "sticky",
    top: 0,
    zIndex: 50,
    boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
  },
  navContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "1rem 1.5rem",
    maxWidth: "1440px",
    margin: "0 auto",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    cursor: "pointer",
  },
  logo: {
    width: "2.5rem",
    height: "2.5rem",
    borderRadius: "var(--radius-lg)",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.25rem",
  },
  brandName: {
    color: "white",
    fontWeight: 600,
    fontSize: "1rem",
  },
  brandSubtext: {
    color: "#94a3b8",
    fontSize: "0.75rem",
  },
  profileSection: {
    position: "relative",
  },
  profileButton: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    cursor: "pointer",
    padding: "0.5rem 0.75rem",
    borderRadius: "var(--radius-lg)",
    border: "1px solid #334155",
    background: "rgba(255,255,255,0.05)",
    transition: "all var(--transition-base)",
  },
  avatar: {
    width: "2rem",
    height: "2rem",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarText: {
    color: "white",
    fontWeight: 600,
    fontSize: "0.75rem",
  },
  profileInfo: {
    textAlign: "left",
  },
  profileName: {
    color: "white",
    fontSize: "0.875rem",
    fontWeight: 500,
  },
  profileRole: {
    color: "#94a3b8",
    fontSize: "0.75rem",
  },
  chevron: {
    color: "#94a3b8",
    fontSize: "0.75rem",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 40,
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 0.5rem)",
    right: 0,
    background: "white",
    borderRadius: "var(--radius-lg)",
    boxShadow: "var(--shadow-xl)",
    border: "1px solid var(--border-light)",
    minWidth: "16rem",
    overflow: "hidden",
    zIndex: 50,
  },
  dropdownHeader: {
    padding: "1rem",
    background: "var(--bg-secondary)",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },
  dropdownAvatar: {
    width: "2.5rem",
    height: "2.5rem",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownAvatarText: {
    color: "white",
    fontWeight: 600,
    fontSize: "0.875rem",
  },
  dropdownName: {
    fontSize: "0.9375rem",
    fontWeight: 600,
    color: "var(--text-primary)",
  },
  dropdownRole: {
    fontSize: "0.75rem",
    color: "var(--text-secondary)",
  },
  dropdownItem: {
    padding: "0.75rem 1rem",
    cursor: "pointer",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: "var(--text-primary)",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    transition: "background var(--transition-fast)",
  },
  dropdownDivider: {
    height: "1px",
    background: "var(--border-light)",
  },
};

export default AdminNavbar;
