import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createAnnouncement, getAllAnnouncements, deleteAnnouncement } from "../services/announcementService";

function AdminAnnouncements() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    const result = await getAllAnnouncements();
    if (result.success) {
      setAnnouncements(result.announcements);
    }
  };

  const addNotice = async () => {
    if (!notice.trim()) { alert("Please enter an announcement."); return; }
    const result = await createAnnouncement({
      message: notice,
      date: new Date().toISOString()
    });
    if (result.success) {
      setNotice("");
      loadAnnouncements();
    }
  };

  const deleteNotice = async (id) => {
    const result = await deleteAnnouncement(id);
    if (result.success) {
      loadAnnouncements();
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1e293b, #0f172a)", padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ fontSize: "28px" }}>📢</div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "18px" }}>Announcements</div>
            <div style={{ color: "#94a3b8", fontSize: "12px" }}>Post notices to all students</div>
          </div>
        </div>
        <button onClick={() => navigate("/admin-dashboard")} style={{ padding: "9px 20px", background: "rgba(255,255,255,0.1)", color: "white", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "9px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
          ← Back
        </button>
      </div>

      <div style={{ padding: "28px 32px", maxWidth: "900px", margin: "0 auto" }}>

        {/* Add Notice */}
        <div style={{ background: "white", borderRadius: "18px", padding: "26px", marginBottom: "24px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <div style={{ width: "4px", height: "20px", background: "linear-gradient(#f43f5e,#fa709a)", borderRadius: "4px" }} />
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#1e293b" }}>New Announcement</h3>
          </div>
          <textarea
            value={notice}
            onChange={e => setNotice(e.target.value)}
            placeholder="Type your announcement here..."
            rows={4}
            style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "1.5px solid #e2e8f0", boxSizing: "border-box", fontSize: "14px", resize: "none", background: "#f8fafc", fontFamily: "inherit", outline: "none" }}
          />
          <button onClick={addNotice} style={{ marginTop: "14px", padding: "11px 28px", background: "linear-gradient(135deg,#f43f5e,#fa709a)", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: 700, fontSize: "14px", boxShadow: "0 4px 14px rgba(244,63,94,0.35)" }}>
            📢 Post Announcement
          </button>
        </div>

        {/* List */}
        <div style={{ background: "white", borderRadius: "18px", padding: "26px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
            <div style={{ width: "4px", height: "20px", background: "linear-gradient(#f59e0b,#ef4444)", borderRadius: "4px" }} />
            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#1e293b" }}>Posted ({announcements.length})</h3>
          </div>
          {announcements.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
              <div style={{ fontSize: "40px", marginBottom: "10px" }}>📭</div>
              <p>No announcements yet.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {[...announcements].reverse().map((a) => (
                <div key={a.id} style={{ padding: "18px 20px", borderRadius: "14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderLeft: "4px solid #f43f5e", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: "0 0 6px", fontWeight: 600, color: "#1e293b", fontSize: "15px", lineHeight: 1.5 }}>{a.message}</p>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>📅 {new Date(a.date).toLocaleDateString()}</span>
                  </div>
                  <button onClick={() => deleteNotice(a.id)} style={{ padding: "6px 14px", background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "12px", flexShrink: 0 }}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminAnnouncements;