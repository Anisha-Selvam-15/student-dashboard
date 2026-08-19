import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { registerUser } from "../services/authService";
import { createStudent } from "../services/studentService";

function Signup() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toTitleCase = (str) =>
    str.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\B\w/g, (c) => c.toLowerCase());

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: name === "fullName" ? toTitleCase(value) : value });
  };

  const handleSignup = async () => {
    if (!user.fullName || !user.email || !user.password || !user.confirmPassword) {
      setError("Please fill all fields.");
      return;
    }
    if (user.password !== user.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (user.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    
    const authResult = await registerUser(user.email, user.password);
    
    if (authResult.success) {
      console.log('✅ Auth successful, user ID:', authResult.user.uid);
      // Wait for auth to propagate
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const studentData = {
        fullName: user.fullName,
        email: user.email,
        registerNumber: "",
        department: "",
        year: "",
        section: "",
        phone: "",
        role: "student",
        status: "pending"
      };
      
      console.log('Creating student profile with data:', studentData);
      const studentResult = await createStudent(authResult.user.uid, studentData);
      console.log('Student creation result:', studentResult);
      
      if (studentResult.success) {
        console.log('✅ Student profile created successfully with ID:', studentResult.id);
        setLoading(false);
        alert("Account created successfully! Please wait for admin approval before logging in.");
        navigate("/");
      } else {
        console.error('❌ Failed to create student profile:', studentResult.error);
        setError(`Failed to create student profile: ${studentResult.error}`);
        setLoading(false);
      }
    } else {
      if (authResult.error.includes("email-already-in-use")) {
        setError("Account already exists with this email.");
      } else {
        setError(authResult.error);
      }
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Top Purple Section */}
      <div style={styles.topSection}>
        <div style={styles.icon}>🎓</div>
        <h1 style={styles.topTitle}>Join Student Portal</h1>
        <p style={styles.topSubtitle}>
          Create your account and get access to your complete
          <br />
          academic dashboard.
        </p>
      </div>

      {/* White Form Section */}
      <div style={styles.formSection}>
        <div style={styles.formContainer}>
          <h2 style={styles.formTitle}>Create Account</h2>
          <p style={styles.formSubtitle}>Fill in your details to get started</p>

          <div style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={user.fullName}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="your.email@university.edu"
                value={user.email}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                value={user.password}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Re-enter your password"
                value={user.confirmPassword}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            {error && (
              <div style={styles.errorBox}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              onClick={handleSignup}
              disabled={loading}
              style={{
                ...styles.signInButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            <p style={styles.signupText}>
              Already have an account?{" "}
              <span onClick={() => navigate("/")} style={styles.signupLink}>
                Sign In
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
    gap: "1rem",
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

export default Signup;
