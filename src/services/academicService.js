import { db } from "../firebase";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where, serverTimestamp, onSnapshot } from "firebase/firestore";

const academicRecordsCollection = collection(db, "academicRecords");

export const createAcademicRecord = async (recordData) => {
  try {
    const docRef = await addDoc(academicRecordsCollection, {
      ...recordData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAllAcademicRecords = async () => {
  try {
    const querySnapshot = await getDocs(academicRecordsCollection);
    const records = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, records };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAcademicRecordsByStudent = async (studentId) => {
  try {
    const q = query(academicRecordsCollection, where("studentId", "==", studentId));
    const querySnapshot = await getDocs(q);
    const records = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, records };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateAcademicRecord = async (recordId, updates) => {
  try {
    const recordRef = doc(db, "academicRecords", recordId);
    await updateDoc(recordRef, updates);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteAcademicRecord = async (recordId) => {
  try {
    await deleteDoc(doc(db, "academicRecords", recordId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const subscribeToAcademicRecords = (callback) => {
  return onSnapshot(academicRecordsCollection, (snapshot) => {
    const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(records);
  });
};
