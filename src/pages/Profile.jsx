import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { updateStudent } from "../services/studentService";
import Navbar from "../components/Navbar";
import PageContainer from "../components/PageContainer";
import Card from "../components/Card";
import Button from "../components/Button";

function Profile() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
  const savedProfile = JSON.parse(localStorage.getItem("studentProfile")) || {};

  const [student, setStudent] = useState({
    fullName: savedProfile.fullName || currentUser.fullName || "",
    registerNo: savedProfile.registerNo || "",
    email: savedProfile.email || currentUser.email || "",
    department: savedProfile.department || "",
    year: savedProfile.year || "",
    classSection: savedProfile.classSection || "",
    dob: savedProfile.dob || "",
    phone: savedProfile.phone || "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [profileImage, setProfileImage] = useState("");
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);

  useEffect(() => {
    const image = localStorage.getItem("profileImage");
    setProfileImage(image || "");
  }, []);

  const saveProfile = async () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser")) || {};
    
    if (currentUser.id) {
      const updates = {
        fullName: student.fullName,
        registerNumber: student.registerNo,
        email: student.email,
        department: student.department,
        year: student.year,
        section: student.classSection,
        dob: student.dob,
        phone: student.phone
      };
      
      const result = await updateStudent(currentUser.id, updates);
      
      if (result.success) {
        const updatedUser = { ...currentUser, ...updates };
        localStorage.setItem("currentUser", JSON.stringify(updatedUser));
        localStorage.setItem("studentProfile", JSON.stringify(student));
        setIsEditing(false);
        setMessage({ text: "Profile updated successfully!", type: "success" });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        setMessage({ text: "Failed to update profile. Please try again.", type: "error" });
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      }
    } else {
      localStorage.setItem("studentProfile", JSON.stringify(student));
      const updatedUser = { ...currentUser, fullName: student.fullName };
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      setIsEditing(false);
      setMessage({ text: "Profile updated successfully!", type: "success" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result);
      localStorage.setItem("profileImage", reader.result);
    };
    reader.readAsDataURL(file);
    setShowPhotoMenu(false);
  };

  const removePhoto = () => {
    localStorage.removeItem("profileImage");
    setProfileImage("");
    setShowPhotoMenu(false);
  };

  const initials = student.fullName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "ST";

  return (
    <div style={styles.wrapper}>
      <Navbar studentName={student.fullName} profileImage={profileImage} currentPage="profile" />
      <PageContainer title="My Profile" subtitle="Manage your personal information">
        {message.text && (
          <div style={{
            ...styles.message,
            background: message.type === "success" ? "#f0fdf4" : "#fef2f2",
            color: message.type === "success" ? "var(--success)" : "var(--error)",
            border: `1px solid ${message.type === "success" ? "#bbf7d0" : "#fecaca"}`,
          }}>
            <span>{message.type === "success" ? "✓" : "⚠"}</span> {message.text}
          </div>
        )}

        <div style={styles.grid}>
          <Card style={styles.profileCard}>
            <div style={styles.avatarSection}>
              <div style={styles.avatarWrapper}>
                <div style={styles.avatar} onClick={() => setShowPhotoMenu(!showPhotoMenu)}>
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" style={styles.avatarImg} />
                  ) : (
                    <span style={styles.avatarText}>{initials}</span>
                  )}
                </div>
                {showPhotoMenu && (
                  <>
                    <div style={styles.overlay} onClick={() => setShowPhotoMenu(false)} />
                    <div style={styles.photoMenu}>
                      <label style={styles.photoMenuItem}>
                        <span>📷</span> Upload Photo
                        <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                      </label>
                      {profileImage && (
                        <div style={{ ...styles.photoMenuItem, color: "var(--error)" }} onClick={removePhoto}>
                          <span>🗑️</span> Remove Photo
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              <div>
                <h3 style={styles.profileName}>{student.fullName || "Student"}</h3>
                <p style={styles.profileEmail}>{student.email}</p>
                {student.registerNo && <div style={styles.badge}>{student.registerNo}</div>}
              </div>
            </div>
            <div style={styles.profileTags}>
              {student.department && <span style={styles.tag}>{student.department}</span>}
              {student.year && <span style={styles.tag}>{student.year}</span>}
              {student.classSection && <span style={styles.tag}>Section {student.classSection}</span>}
            </div>
          </Card>

          <div style={styles.formSection}>
            <Card>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>Personal Information</h3>
                <Button
                  variant={isEditing ? "primary" : "secondary"}
                  onClick={() => (isEditing ? saveProfile() : setIsEditing(true))}
                >
                  {isEditing ? "💾 Save Changes" : "✏️ Edit Profile"}
                </Button>
              </div>

              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    type="text"
                    value={student.fullName}
                    onChange={(e) => setStudent({ ...student, fullName: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Register Number</label>
                  <input
                    type="text"
                    value={student.registerNo}
                    onChange={(e) => setStudent({ ...student, registerNo: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    value={student.email}
                    onChange={(e) => setStudent({ ...student, email: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Phone Number</label>
                  <input
                    type="tel"
                    value={student.phone}
                    onChange={(e) => setStudent({ ...student, phone: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Date of Birth</label>
                  <input
                    type="date"
                    value={student.dob}
                    onChange={(e) => setStudent({ ...student, dob: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Department</label>
                  <select
                    value={student.department}
                    onChange={(e) => setStudent({ ...student, department: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  >
                    <option value="">Select Department</option>
                    {["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL"].map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Year</label>
                  <select
                    value={student.year}
                    onChange={(e) => setStudent({ ...student, year: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  >
                    <option value="">Select Year</option>
                    {["1st Year", "2nd Year", "3rd Year", "4th Year"].map((year) => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Section</label>
                  <select
                    value={student.classSection}
                    onChange={(e) => setStudent({ ...student, classSection: e.target.value })}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      background: isEditing ? "white" : "var(--bg-tertiary)",
                    }}
                  >
                    <option value="">Select Section</option>
                    {["A", "B", "C", "D", "E", "F"].map((sec) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>
          </div>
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
  message: {
    padding: "0.75rem 1rem",
    borderRadius: "var(--radius-md)",
    marginBottom: "1.5rem",
    fontWeight: 500,
    fontSize: "0.875rem",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  grid: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  profileCard: {
    padding: "1.5rem",
  },
  avatarSection: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1rem",
  },
  avatarWrapper: {
    position: "relative",
    flexShrink: 0,
  },
  avatar: {
    width: "5rem",
    height: "5rem",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    cursor: "pointer",
    border: "3px solid var(--bg-secondary)",
    boxShadow: "var(--shadow-md)",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  avatarText: {
    color: "white",
    fontWeight: 700,
    fontSize: "1.5rem",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 40,
  },
  photoMenu: {
    position: "absolute",
    top: "calc(100% + 0.5rem)",
    left: 0,
    background: "white",
    borderRadius: "var(--radius-lg)",
    boxShadow: "var(--shadow-xl)",
    border: "1px solid var(--border-light)",
    minWidth: "10rem",
    overflow: "hidden",
    zIndex: 50,
  },
  photoMenuItem: {
    padding: "0.75rem 1rem",
    cursor: "pointer",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: "var(--text-primary)",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    borderBottom: "1px solid var(--border-light)",
  },
  profileName: {
    fontSize: "1.125rem",
    fontWeight: 700,
    color: "var(--text-primary)",
    margin: "0 0 0.2rem",
  },
  profileEmail: {
    fontSize: "0.8125rem",
    color: "var(--text-secondary)",
    margin: "0 0 0.4rem",
    wordBreak: "break-all",
  },
  badge: {
    display: "inline-block",
    background: "var(--bg-tertiary)",
    color: "var(--text-secondary)",
    padding: "0.2rem 0.6rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  profileTags: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
    marginTop: "0.75rem",
  },
  tag: {
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    color: "white",
    padding: "0.3rem 0.75rem",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 500,
  },
  formSection: {
    display: "flex",
    flexDirection: "column",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.25rem",
  },
  cardTitle: {
    fontSize: "1rem",
    fontWeight: 600,
    color: "var(--text-primary)",
    margin: 0,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "1rem",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    fontSize: "0.8125rem",
    fontWeight: 500,
    color: "var(--text-secondary)",
  },
  input: {
    width: "100%",
    padding: "0.625rem 0.75rem",
    border: "1px solid var(--border-light)",
    borderRadius: "var(--radius-md)",
    fontSize: "0.9375rem",
    color: "var(--text-primary)",
    transition: "all var(--transition-base)",
    boxSizing: "border-box",
  },
};

export default Profile;
