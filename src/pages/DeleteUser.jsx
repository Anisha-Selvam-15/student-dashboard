import { useState } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword, deleteUser } from "firebase/auth";
import { collection, query, where, getDocs, deleteDoc } from "firebase/firestore";

function DeleteUser() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleDelete = async () => {
    try {
      setMessage("Processing...");
      
      // Sign in as the user
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userId = userCredential.user.uid;
      
      // Delete student document from Firestore
      const q = query(collection(db, "students"), where("userId", "==", userId));
      const snapshot = await getDocs(q);
      for (const doc of snapshot.docs) {
        await deleteDoc(doc.ref);
      }
      
      // Delete the auth user
      await deleteUser(userCredential.user);
      
      setMessage("✅ Account deleted successfully! You can now sign up again.");
      setEmail("");
      setPassword("");
    } catch (error) {
      setMessage("❌ Error: " + error.message);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "400px", margin: "0 auto" }}>
      <h2>Delete Account</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ width: "100%", padding: "0.5rem", marginBottom: "1rem" }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ width: "100%", padding: "0.5rem", marginBottom: "1rem" }}
      />
      <button onClick={handleDelete} style={{ padding: "0.5rem 1rem" }}>
        Delete Account
      </button>
      {message && <p style={{ marginTop: "1rem" }}>{message}</p>}
    </div>
  );
}

export default DeleteUser;
