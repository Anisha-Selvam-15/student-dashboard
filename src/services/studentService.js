import { db } from "../firebase";
import { collection, addDoc, getDoc, getDocs, updateDoc, deleteDoc, doc, query, where, serverTimestamp } from "firebase/firestore";

const studentsCollection = collection(db, "students");

export const createStudent = async (userId, studentData) => {
  try {
    const docRef = await addDoc(studentsCollection, {
      userId,
      ...studentData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getStudentByUserId = async (userId) => {
  try {
    const q = query(studentsCollection, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { success: true, student: { id: doc.id, ...doc.data() } };
    }
    return { success: false, error: "Student not found" };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAllStudents = async () => {
  try {
    const querySnapshot = await getDocs(studentsCollection);
    const students = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, students };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateStudent = async (studentId, updates) => {
  try {
    const studentRef = doc(db, "students", studentId);
    await updateDoc(studentRef, updates);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteStudent = async (studentId) => {
  try {
    await deleteDoc(doc(db, "students", studentId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
