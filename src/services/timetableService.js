import { db } from "../firebase";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";

const timetableCollection = collection(db, "timetable");

export const saveTimetableData = async (key, data) => {
  try {
    const docRef = doc(db, "timetable", key);
    await setDoc(docRef, { data, updatedAt: new Date() });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getTimetableData = async (key) => {
  try {
    const docRef = doc(db, "timetable", key);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data().data };
    }
    return { success: true, data: null };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const subscribeToTimetableData = (key, callback) => {
  const docRef = doc(db, "timetable", key);
  return onSnapshot(docRef, (doc) => {
    if (doc.exists()) {
      callback(doc.data().data);
    } else {
      callback(null);
    }
  });
};
