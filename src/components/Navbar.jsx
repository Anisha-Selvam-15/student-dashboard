import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Navbar({ studentName, profileImage, currentPage }) {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const initials = studentName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "ST";

  return (
    <nav style={styles.nav}>
      <div style={styles.navContainer}>
        <div style={styles.brand} onClick={() => navigate("/dashboard")}>
          <div style={styles.logo}>🎓</div>
          <div>
            <div style={styles.brandName}>Student Portal</div>
            <div style={styles.brandSubtext}>Dashboard</div>
          </div>
        </div>

        <div style={styles.profileSection}>
          <div style={styles.profileButton} onClick={() => setShowMenu(!showMenu)}>
            <div style={styles.avatar}>
              {profileImage ? (
                <img src={profileImage} alt="Profile" style={styles.avatarImg} />
              ) : (
                <span style={styles.avatarText}>{initials}</span>
              )}
            </div>
            <div style={styles.profileInfo}>
              <div style={styles.profileName}>{studentName || "Student"}</div>
              <div style={styles.profileRole}>Student</div>
            </div>
            <span style={styles.chevron}>▾</span>
          </div>

          {showMenu && (
            <>
              <div style={styles.overlay} onClick={() => setShowMenu(false)} />
              <div style={styles.dropdown}>
                {currentPage === "profile" ? (
                  <div style={styles.dropdownItem} onClick={() => { navigate("/dashboard"); setShowMenu(false); }}>
                    <span>📊</span> Dashboard
                  </div>
                ) : (
                  <div style={styles.dropdownItem} onClick={() => { navigate("/profile"); setShowMenu(false); }}>
                    <span>👤</span> Profile
                  </div>
                )}
                <div style={styles.dropdownDivider} />
                <div style={{...styles.dropdownItem, color: "var(--error)"}} onClick={() => { localStorage.removeItem("currentUser"); navigate("/"); }}>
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
    background: "white",
    borderBottom: "1px solid var(--border-light)",
    position: "sticky",
    top: 0,
    zIndex: 50,
    boxShadow: "var(--shadow-sm)",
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
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.25rem",
  },
  brandName: {
    color: "var(--text-primary)",
    fontWeight: 600,
    fontSize: "1rem",
  },
  brandSubtext: {
    color: "var(--text-tertiary)",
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
    border: "1px solid var(--border-light)",
    background: "white",
    transition: "all var(--transition-base)",
  },
  avatar: {
    width: "2rem",
    height: "2rem",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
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
    color: "var(--text-primary)",
    fontSize: "0.875rem",
    fontWeight: 500,
  },
  profileRole: {
    color: "var(--text-tertiary)",
    fontSize: "0.75rem",
  },
  chevron: {
    color: "var(--text-tertiary)",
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
    minWidth: "12rem",
    overflow: "hidden",
    zIndex: 50,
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

export default Navbar;
