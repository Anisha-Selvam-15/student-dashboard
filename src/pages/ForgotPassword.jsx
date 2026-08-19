import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { resetPassword } from "../services/authService";
import Button from "../components/Button";

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email) {
      setMessage({ text: "Please enter your email address.", type: "error" });
      return;
    }
    setLoading(true);
    const result = await resetPassword(email);
    setLoading(false);
    
    if (result.success) {
      setMessage({
        text: "Password reset instructions have been sent to your email!",
        type: "success",
      });
      setTimeout(() => navigate("/"), 2000);
    } else {
      setMessage({ text: "Failed to send reset email. Please check your email address.", type: "error" });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>🔐</div>
        <h2 style={styles.title}>Forgot Password?</h2>
        <p style={styles.subtitle}>
          Enter your email address and we'll send you instructions to reset your password.
        </p>

        <div style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              placeholder="your.email@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleReset()}
              style={styles.input}
            />
          </div>

          {message.text && (
            <div
              style={{
                ...styles.message,
                background: message.type === "success" ? "#f0fdf4" : "#fef2f2",
                color: message.type === "success" ? "var(--success)" : "var(--error)",
                border: `1px solid ${message.type === "success" ? "#bbf7d0" : "#fecaca"}`,
              }}
            >
              {message.type === "success" ? "✓" : "⚠"} {message.text}
            </div>
          )}

          <Button onClick={handleReset} fullWidth disabled={loading}>
            {loading ? "Sending..." : "Send Reset Instructions"}
          </Button>

          <p style={styles.backLink}>
            Remember your password?{" "}
            <span onClick={() => navigate("/")} style={styles.link}>
              Sign In
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg-secondary)",
    padding: "2rem 1rem",
  },
  card: {
    background: "white",
    borderRadius: "var(--radius-xl)",
    padding: "3rem 2.5rem",
    maxWidth: "28rem",
    width: "100%",
    boxShadow: "var(--shadow-xl)",
    textAlign: "center",
  },
  icon: {
    fontSize: "4rem",
    marginBottom: "1.5rem",
  },
  title: {
    fontSize: "1.875rem",
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: "0.75rem",
  },
  subtitle: {
    color: "var(--text-secondary)",
    fontSize: "0.9375rem",
    lineHeight: 1.6,
    marginBottom: "2rem",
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
    textAlign: "left",
  },
  label: {
    fontSize: "0.875rem",
    fontWeight: 500,
    color: "var(--text-primary)",
  },
  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    border: "1px solid var(--border-light)",
    borderRadius: "var(--radius-md)",
    fontSize: "0.9375rem",
    background: "white",
    color: "var(--text-primary)",
    transition: "all var(--transition-base)",
  },
  message: {
    padding: "0.75rem 1rem",
    borderRadius: "var(--radius-md)",
    fontSize: "0.875rem",
    fontWeight: 500,
    textAlign: "center",
  },
  backLink: {
    textAlign: "center",
    color: "var(--text-secondary)",
    fontSize: "0.875rem",
    marginTop: "0.5rem",
  },
  link: {
    color: "var(--primary)",
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default ForgotPassword;
