import { db } from "../firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, query, where, serverTimestamp, onSnapshot } from "firebase/firestore";

const attendanceCollection = collection(db, "attendance");

export const createAttendanceSession = async (sessionData) => {
  try {
    const docRef = await addDoc(attendanceCollection, {
      ...sessionData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAllAttendanceSessions = async () => {
  try {
    const querySnapshot = await getDocs(attendanceCollection);
    const sessions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, sessions };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAttendanceByStudent = async (registerNo) => {
  try {
    const querySnapshot = await getDocs(attendanceCollection);
    const sessions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, sessions };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteAttendanceSession = async (sessionId) => {
  try {
    await deleteDoc(doc(db, "attendance", sessionId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const subscribeToAttendance = (callback) => {
  return onSnapshot(attendanceCollection, (snapshot) => {
    const sessions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(sessions);
  });
};
