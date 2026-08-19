import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import PageContainer from "../components/PageContainer";
import Card from "../components/Card";

function Dashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState({});
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser")) || {};
    setCurrentUser(user);
    const image = localStorage.getItem("profileImage");
    setProfileImage(image || "");
  }, []);

  const studentName = currentUser.fullName || "Student";
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const quickAccessCards = [
    {
      path: "/assignments",
      icon: "📚",
      label: "Academic Info",
      desc: "Assignments, seminars & projects",
      color: "var(--primary)",
    },
    {
      path: "/timetable",
      icon: "📅",
      label: "Timetable",
      desc: "Class & exam schedules",
      color: "#3b82f6",
    },
    {
      path: "/attendance",
      icon: "📊",
      label: "Attendance",
      desc: "Check attendance status",
      color: "#10b981",
    },
    {
      path: "/announcements",
      icon: "📢",
      label: "Announcements",
      desc: "Important college updates",
      color: "#f59e0b",
    },
  ];

  return (
    <div style={styles.wrapper}>
      <Navbar studentName={studentName} profileImage={profileImage} />
      <PageContainer>
        <Card style={styles.welcomeCard}>
          <div style={styles.welcomeContent}>
            <div>
              <p style={styles.greetingText}>{greeting},</p>
              <h1 style={styles.welcomeName}>{studentName} 👋</h1>
              <p style={styles.welcomeDate}>
                {now.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        </Card>

        <div style={styles.sectionHeader}>
          <div style={styles.accentBar} />
          <h2 style={styles.sectionTitle}>Quick Access</h2>
        </div>

        <div style={styles.cardsGrid}>
          {quickAccessCards.map((card) => (
            <Card
              key={card.path}
              onClick={() => navigate(card.path)}
              hover
              style={styles.quickCard}
            >
              <div style={{ ...styles.cardIcon, color: card.color }}>{card.icon}</div>
              <h3 style={styles.cardLabel}>{card.label}</h3>
              <p style={styles.cardDesc}>{card.desc}</p>
              <div style={styles.cardArrow}>→</div>
            </Card>
          ))}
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
  welcomeCard: {
    background: "linear-gradient(135deg, var(--primary), var(--primary-light))",
    color: "white",
    marginBottom: "2rem",
    padding: "2rem",
  },
  welcomeContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greetingText: {
    fontSize: "0.875rem",
    opacity: 0.9,
    marginBottom: "0.25rem",
  },
  welcomeName: {
    fontSize: "2rem",
    fontWeight: 700,
    margin: "0.25rem 0",
  },
  welcomeDate: {
    fontSize: "0.9375rem",
    opacity: 0.85,
    marginTop: "0.5rem",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    marginBottom: "1.5rem",
  },
  accentBar: {
    width: "0.25rem",
    height: "1.5rem",
    background: "linear-gradient(to bottom, var(--primary), var(--primary-light))",
    borderRadius: "9999px",
  },
  sectionTitle: {
    fontSize: "1.25rem",
    fontWeight: 600,
    color: "var(--text-primary)",
    margin: 0,
  },
  cardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "1.5rem",
  },
  quickCard: {
    position: "relative",
    padding: "1.75rem",
  },
  cardIcon: {
    fontSize: "2.5rem",
    marginBottom: "1rem",
  },
  cardLabel: {
    fontSize: "1.125rem",
    fontWeight: 600,
    color: "var(--text-primary)",
    marginBottom: "0.5rem",
  },
  cardDesc: {
    fontSize: "0.875rem",
    color: "var(--text-secondary)",
    lineHeight: 1.5,
  },
  cardArrow: {
    position: "absolute",
    bottom: "1.5rem",
    right: "1.5rem",
    color: "var(--primary)",
    fontSize: "1.25rem",
    fontWeight: 700,
  },
};

export default Dashboard;
