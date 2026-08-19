import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { cleanupAllData } from "../services/cleanupService";

function CleanupPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleCleanup = async () => {
    if (!window.confirm("⚠️ This will DELETE ALL student data and authentication accounts. Are you sure?")) {
      return;
    }
    
    setLoading(true);
    const result = await cleanupAllData();
    
    if (result.success) {
      setMessage("✅ " + result.message);
      setTimeout(() => navigate("/signup"), 2000);
    } else {
      setMessage("❌ Error: " + result.error);
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🧹 Database Cleanup</h1>
        <p style={styles.description}>
          This will delete all student profiles from Firestore and clear authentication data.
          Use this to start fresh with your email.
        </p>
        
        <button
          onClick={handleCleanup}
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Cleaning..." : "Delete All Data"}
        </button>

        {message && (
          <div style={styles.message}>
            {message}
          </div>
        )}

        <button
          onClick={() => navigate("/")}
          style={styles.backButton}
        >
          ← Back to Login
        </button>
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
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    padding: "2rem",
  },
  card: {
    background: "white",
    borderRadius: "1rem",
    padding: "3rem",
    maxWidth: "500px",
    width: "100%",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 700,
    color: "#1f2937",
    marginBottom: "1rem",
    textAlign: "center",
  },
  description: {
    color: "#6b7280",
    fontSize: "1rem",
    lineHeight: 1.6,
    marginBottom: "2rem",
    textAlign: "center",
  },
  button: {
    width: "100%",
    padding: "1rem",
    background: "#dc2626",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    fontSize: "1rem",
    fontWeight: 600,
    marginBottom: "1rem",
  },
  backButton: {
    width: "100%",
    padding: "1rem",
    background: "transparent",
    color: "#7c3aed",
    border: "1px solid #7c3aed",
    borderRadius: "0.5rem",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  message: {
    padding: "1rem",
    background: "#f3f4f6",
    borderRadius: "0.5rem",
    marginBottom: "1rem",
    textAlign: "center",
    fontSize: "0.9rem",
  },
};

export default CleanupPage;
