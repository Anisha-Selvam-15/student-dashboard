import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { getStudentByUserId } from "../services/studentService";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("savedCredentials");
    if (saved) {
      const { savedEmail, savedPassword } = JSON.parse(saved);
      setEmail(savedEmail || "");
      setPassword(savedPassword || "");
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    setLoading(true);
    
    const result = await loginUser(email, password);
    
    if (result.success) {
      const studentResult = await getStudentByUserId(result.user.uid);
      
      if (studentResult.success) {
        const student = studentResult.student;
        
        // Check approval status
        if (student.status === "pending") {
          setError("Your account is pending admin approval. Please wait for approval to access the portal.");
          setLoading(false);
          return;
        }
        
        if (student.status === "rejected") {
          setError("Your account has been rejected. Please contact the administrator.");
          setLoading(false);
          return;
        }
        
        // Only approved students can login
        if (student.status === "approved") {
          if (rememberMe) {
            localStorage.setItem("savedCredentials", JSON.stringify({ savedEmail: email, savedPassword: password }));
          } else {
            localStorage.removeItem("savedCredentials");
          }
          localStorage.setItem("currentUser", JSON.stringify({
            uid: result.user.uid,
            email: result.user.email,
            ...student
          }));
          setLoading(false);
          navigate("/dashboard");
        } else {
          setError("Account status unknown. Please contact administrator.");
          setLoading(false);
        }
      } else {
        setError("Student profile not found. Please sign up or contact admin.");
        setLoading(false);
      }
    } else {
      setError("Invalid email or password.");
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Top Purple Section */}
      <div style={styles.topSection}>
        <div style={styles.icon}>🎓</div>
        <h1 style={styles.topTitle}>Student Portal</h1>
        <p style={styles.topSubtitle}>
          Access your academic dashboard, timetables, attendance
          <br />
          and announcements — all in one place.
        </p>
      </div>

      {/* White Form Section */}
      <div style={styles.formSection}>
        <div style={styles.formContainer}>
          <h2 style={styles.formTitle}>Welcome Back</h2>
          <p style={styles.formSubtitle}>Sign in to your student account</p>

          <div style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                placeholder="your.email@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                style={styles.input}
              />
            </div>

            <div style={styles.forgotPassword}>
              <span onClick={() => navigate("/forgotpassword")} style={styles.link}>
                Forgot Password?
              </span>
            </div>

            <div style={styles.rememberRow}>
              <label style={styles.rememberLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={styles.checkbox}
                />
                Remember me
              </label>
            </div>

            {error && (
              <div style={styles.errorBox}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              style={{
                ...styles.signInButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p style={styles.signupText}>
              Don't have an account?{" "}
              <span onClick={() => navigate("/signup")} style={styles.signupLink}>
                Sign Up
              </span>
            </p>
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
    background: "linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)",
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
    color: "#1f2937",
  },
  input: {
    width: "100%",
    padding: "0.75rem 1rem",
    border: "1px solid #d1d5db",
    borderRadius: "0.5rem",
    fontSize: "0.9375rem",
    background: "white",
    color: "#1f2937",
    transition: "all 0.2s ease",
    outline: "none",
  },
  forgotPassword: {
    textAlign: "right",
    marginTop: "-0.5rem",
  },
  rememberRow: {
    display: "flex",
    alignItems: "center",
    marginTop: "-0.5rem",
  },
  rememberLabel: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    color: "#4b5563",
    cursor: "pointer",
    fontWeight: 500,
  },
  checkbox: {
    width: "1rem",
    height: "1rem",
    accentColor: "#7c3aed",
    cursor: "pointer",
  },
  link: {
    color: "#7c3aed",
    fontSize: "0.875rem",
    cursor: "pointer",
    fontWeight: 500,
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
    background: "#7c3aed",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    fontWeight: 600,
    fontSize: "1rem",
    transition: "all 0.2s ease",
  },
  signupText: {
    textAlign: "center",
    color: "#6b7280",
    fontSize: "0.875rem",
    marginTop: "0.5rem",
  },
  signupLink: {
    color: "#7c3aed",
    fontWeight: 600,
    cursor: "pointer",
  },
};

export default Login;
