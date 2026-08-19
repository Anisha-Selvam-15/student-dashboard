import { auth, db } from "../firebase";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";

export const cleanupAllData = async () => {
  try {
    // 1. Delete all students from Firestore
    const studentsSnapshot = await getDocs(collection(db, "students"));
    for (const document of studentsSnapshot.docs) {
      await deleteDoc(doc(db, "students", document.id));
    }
    
    // 2. Sign out current user
    await auth.signOut().catch(() => {});

    // 3. Clear localStorage
    localStorage.clear();
    
    return { success: true, message: "All data cleaned. You can now sign up fresh." };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
