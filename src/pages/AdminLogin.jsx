import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = () => {
    const adminEmail = "admin@gmail.com";
    const adminPassword = "admin123";

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      if (email === adminEmail && password === adminPassword) {
        localStorage.setItem(
          "currentAdmin",
          JSON.stringify({
            email: adminEmail,
            role: "admin",
            name: "Administrator",
          })
        );
        navigate("/admin-dashboard");
      } else {
        setError("Invalid admin credentials.");
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div style={styles.container}>
      {/* Top Navy Section */}
      <div style={styles.topSection}>
        <div style={styles.icon}>👨💼</div>
        <h1 style={styles.topTitle}>Admin Portal</h1>
        <p style={styles.topSubtitle}>
          Manage students, timetables, attendance, and announcements
          <br />
          from one powerful dashboard.
        </p>
      </div>

      {/* White Form Section */}
      <div style={styles.formSection}>
        <div style={styles.formContainer}>
          <h2 style={styles.formTitle}>Admin Login</h2>
          <p style={styles.formSubtitle}>Sign in to the management dashboard</p>

          <div style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Admin Email</label>
              <input
                type="email"
                placeholder="admin@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
                style={styles.input}
              />
            </div>

            {error && (
              <div style={styles.errorBox}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              onClick={handleAdminLogin}
              disabled={loading}
              style={{
                ...styles.signInButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#f9fafb",
  },
  topSection: {
    background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
    padding: "3rem 2rem",
    textAlign: "center",
    color: "white",
  },
  icon: {
    fontSize: "4rem",
    marginBottom: "1rem",
  },
  topTitle: {
    fontSize: "2rem",
    fontWeight: 700,
    margin: "0 0 1rem",
  },
  topSubtitle: {
    fontSize: "1rem",
    opacity: 0.9,
    lineHeight: 1.6,
    maxWidth: "32rem",
    margin: "0 auto",
  },
  formSection: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem 1rem",
  },
  formContainer: {
    width: "100%",
    maxWidth: "26rem",
  },
  formTitle: {
    fontSize: "1.875rem",
    fontWeight: 700,
    color: "#1f2937",
    marginBottom: "0.5rem",
    textAlign: "left",
  },
  formSubtitle: {
    color: "#6b7280",
    fontSize: "0.9375rem",
    marginBottom: "2rem",
    textAlign: "left",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "#3c4758",
  },
  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    border: "1px solid #d1d5db",
    borderRadius: "0.5rem",
    fontSize: "0.9375rem",
    background: "white",
    color: "#465262",
    transition: "all 0.2s ease",
    outline: "none",
  },
  errorBox: {
    background: "#fef2f2",
    color: "#dc2626",
    padding: "0.75rem 1rem",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    border: "1px solid #fecaca",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  signInButton: {
    width: "100%",
    padding: "0.875rem",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    fontWeight: 600,
    fontSize: "1rem",
    transition: "all 0.2s ease",
  },
};

export default AdminLogin;
