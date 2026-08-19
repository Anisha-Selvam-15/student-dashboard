import { useState } from "react";
import { db, auth } from "../firebase";
import { collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";

function FirebaseConnectionTest() {
  const [status, setStatus] = useState({
    firebase: "Testing...",
    auth: "Testing...",
    firestore: "Testing...",
  });
  const [logs, setLogs] = useState([]);
  const [testing, setTesting] = useState(false);

  const addLog = (message, type = "info") => {
    const log = { message, type, time: new Date().toLocaleTimeString() };
    setLogs(prev => [log, ...prev]);
  };

  const testConnection = async () => {
    setTesting(true);
    setLogs([]);
    
    // Test 1: Firebase Initialization
    addLog("🔵 Step 1: Testing Firebase initialization...", "info");
    try {
      if (auth && db) {
        setStatus(prev => ({ ...prev, firebase: "✅ Connected" }));
        addLog("✅ Firebase initialized successfully!", "success");
      } else {
        setStatus(prev => ({ ...prev, firebase: "❌ Failed" }));
        addLog("❌ Firebase not initialized", "error");
        setTesting(false);
        return;
      }
    } catch (error) {
      setStatus(prev => ({ ...prev, firebase: "❌ Failed" }));
      addLog(`❌ Firebase init error: ${error.message}`, "error");
      setTesting(false);
      return;
    }

    // Test 2: Authentication
    addLog("🔵 Step 2: Testing Firebase Authentication...", "info");
    try {
      await signInAnonymously(auth);
      setStatus(prev => ({ ...prev, auth: "✅ Connected" }));
      addLog("✅ Firebase Authentication working!", "success");
    } catch (error) {
      setStatus(prev => ({ ...prev, auth: "❌ Failed" }));
      addLog(`❌ Auth error: ${error.message}`, "error");
    }

    // Test 3: Firestore Write
    addLog("🔵 Step 3: Testing Firestore write...", "info");
    let testDocId = null;
    try {
      const testCollection = collection(db, "connection_test");
      const docRef = await addDoc(testCollection, {
        test: true,
        timestamp: new Date().toISOString(),
        message: "Connection test"
      });
      testDocId = docRef.id;
      addLog(`✅ Firestore write successful! Doc ID: ${docRef.id}`, "success");
    } catch (error) {
      setStatus(prev => ({ ...prev, firestore: "❌ Failed" }));
      addLog(`❌ Firestore write error: ${error.message}`, "error");
      setTesting(false);
      return;
    }

    // Test 4: Firestore Read
    addLog("🔵 Step 4: Testing Firestore read...", "info");
    try {
      const testCollection = collection(db, "connection_test");
      const querySnapshot = await getDocs(testCollection);
      addLog(`✅ Firestore read successful! Found ${querySnapshot.size} documents`, "success");
    } catch (error) {
      setStatus(prev => ({ ...prev, firestore: "❌ Failed" }));
      addLog(`❌ Firestore read error: ${error.message}`, "error");
      setTesting(false);
      return;
    }

    // Test 5: Firestore Delete (cleanup)
    addLog("🔵 Step 5: Cleaning up test data...", "info");
    try {
      if (testDocId) {
        await deleteDoc(doc(db, "connection_test", testDocId));
        addLog("✅ Test data cleaned up successfully!", "success");
      }
    } catch (error) {
      addLog(`⚠️ Cleanup warning: ${error.message}`, "warning");
    }

    setStatus(prev => ({ ...prev, firestore: "✅ Connected" }));
    addLog("🎉 All tests passed! Firebase is fully connected!", "success");
    setTesting(false);
  };

  const checkCollections = async () => {
    addLog("🔵 Checking existing collections...", "info");
    const collections = [
      "students",
      "attendance", 
      "timetable",
      "assignments",
      "announcements",
      "academicRecords"
    ];

    for (const collName of collections) {
      try {
        const coll = collection(db, collName);
        const snapshot = await getDocs(coll);
        addLog(`📁 ${collName}: ${snapshot.size} documents`, "info");
      } catch (error) {
        addLog(`❌ Error reading ${collName}: ${error.message}`, "error");
      }
    }
  };

  const getLogStyle = (type) => {
    switch (type) {
      case "success": return { ...styles.log, background: "#f0fdf4", color: "#16a34a", borderLeft: "4px solid #16a34a" };
      case "error": return { ...styles.log, background: "#fef2f2", color: "#dc2626", borderLeft: "4px solid #dc2626" };
      case "warning": return { ...styles.log, background: "#fffbeb", color: "#f59e0b", borderLeft: "4px solid #f59e0b" };
      default: return { ...styles.log, background: "#eff6ff", color: "#3b82f6", borderLeft: "4px solid #3b82f6" };
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🔥 Firebase Connection Test</h1>
        <p style={styles.subtitle}>Test your Firebase connection and database access</p>
      </div>

      <div style={styles.content}>
        {/* Status Cards */}
        <div style={styles.statusGrid}>
          <div style={styles.statusCard}>
            <div style={styles.statusIcon}>🔥</div>
            <div style={styles.statusLabel}>Firebase</div>
            <div style={styles.statusValue}>{status.firebase}</div>
          </div>
          <div style={styles.statusCard}>
            <div style={styles.statusIcon}>🔐</div>
            <div style={styles.statusLabel}>Authentication</div>
            <div style={styles.statusValue}>{status.auth}</div>
          </div>
          <div style={styles.statusCard}>
            <div style={styles.statusIcon}>💾</div>
            <div style={styles.statusLabel}>Firestore</div>
            <div style={styles.statusValue}>{status.firestore}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={styles.actions}>
          <button 
            onClick={testConnection} 
            disabled={testing}
            style={{
              ...styles.button,
              background: testing ? "#94a3b8" : "#6366f1",
              cursor: testing ? "not-allowed" : "pointer"
            }}
          >
            {testing ? "🔄 Testing..." : "🚀 Run Connection Test"}
          </button>
          <button 
            onClick={checkCollections}
            disabled={testing}
            style={{
              ...styles.button,
              background: testing ? "#94a3b8" : "#10b981",
              cursor: testing ? "not-allowed" : "pointer"
            }}
          >
            📊 Check Collections
          </button>
        </div>

        {/* Logs */}
        {logs.length > 0 && (
          <div style={styles.logsContainer}>
            <h3 style={styles.logsTitle}>Test Logs</h3>
            <div style={styles.logsList}>
              {logs.map((log, index) => (
                <div key={index} style={getLogStyle(log.type)}>
                  <span style={styles.logTime}>{log.time}</span>
                  <span style={styles.logMessage}>{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div style={styles.instructions}>
          <h3 style={styles.instructionsTitle}>📋 Instructions</h3>
          <ol style={styles.instructionsList}>
            <li>Click <strong>"Run Connection Test"</strong> to verify Firebase connection</li>
            <li>Check that all three status cards show <strong>"✅ Connected"</strong></li>
            <li>Click <strong>"Check Collections"</strong> to see your database collections</li>
            <li>If any test fails, check the logs for error details</li>
            <li>Make sure Firebase Authentication and Firestore are enabled in Firebase Console</li>
          </ol>
        </div>

        {/* Connection Info */}
        <div style={styles.infoBox}>
          <h4 style={styles.infoTitle}>🔗 Connection Details</h4>
          <div style={styles.infoItem}>
            <strong>Project ID:</strong> dashboard-34807
          </div>
          <div style={styles.infoItem}>
            <strong>Auth Domain:</strong> dashboard-34807.firebaseapp.com
          </div>
          <div style={styles.infoItem}>
            <strong>Status:</strong> {
              status.firebase === "✅ Connected" && 
              status.auth === "✅ Connected" && 
              status.firestore === "✅ Connected" 
                ? "✅ Fully Connected" 
                : "⚠️ Not Fully Connected"
            }
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f3f4f6",
    padding: "2rem",
  },
  header: {
    textAlign: "center",
    marginBottom: "2rem",
  },
  title: {
    fontSize: "2.5rem",
    fontWeight: 700,
    color: "#1f2937",
    margin: "0 0 0.5rem",
  },
  subtitle: {
    fontSize: "1.125rem",
    color: "#6b7280",
    margin: 0,
  },
  content: {
    maxWidth: "1000px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "2rem",
  },
  statusGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "1.5rem",
  },
  statusCard: {
    background: "white",
    borderRadius: "1rem",
    padding: "2rem",
    textAlign: "center",
    boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
  },
  statusIcon: {
    fontSize: "3rem",
    marginBottom: "1rem",
  },
  statusLabel: {
    fontSize: "0.875rem",
    color: "#6b7280",
    fontWeight: 600,
    textTransform: "uppercase",
    marginBottom: "0.5rem",
  },
  statusValue: {
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#1f2937",
  },
  actions: {
    display: "flex",
    gap: "1rem",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  button: {
    padding: "1rem 2rem",
    color: "white",
    border: "none",
    borderRadius: "0.75rem",
    fontSize: "1rem",
    fontWeight: 700,
    boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
    transition: "all 0.2s",
  },
  logsContainer: {
    background: "white",
    borderRadius: "1rem",
    padding: "1.5rem",
    boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
  },
  logsTitle: {
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#1f2937",
    margin: "0 0 1rem",
  },
  logsList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    maxHeight: "400px",
    overflowY: "auto",
  },
  log: {
    padding: "0.75rem 1rem",
    borderRadius: "0.5rem",
    display: "flex",
    gap: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
  },
  logTime: {
    opacity: 0.7,
    minWidth: "80px",
  },
  logMessage: {
    flex: 1,
  },
  instructions: {
    background: "white",
    borderRadius: "1rem",
    padding: "1.5rem",
    boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
  },
  instructionsTitle: {
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#1f2937",
    margin: "0 0 1rem",
  },
  instructionsList: {
    margin: 0,
    paddingLeft: "1.5rem",
    color: "#4b5563",
    lineHeight: 1.8,
  },
  infoBox: {
    background: "#eff6ff",
    border: "2px solid #bfdbfe",
    borderRadius: "1rem",
    padding: "1.5rem",
  },
  infoTitle: {
    fontSize: "1.125rem",
    fontWeight: 700,
    color: "#1e40af",
    margin: "0 0 1rem",
  },
  infoItem: {
    fontSize: "0.9375rem",
    color: "#1f2937",
    marginBottom: "0.5rem",
  },
};

export default FirebaseConnectionTest;
