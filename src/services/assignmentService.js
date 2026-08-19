import { db } from "../firebase";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, onSnapshot } from "firebase/firestore";

const assignmentsCollection = collection(db, "assignments");

export const createAssignment = async (assignmentData) => {
  try {
    const docRef = await addDoc(assignmentsCollection, {
      ...assignmentData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAllAssignments = async () => {
  try {
    const querySnapshot = await getDocs(assignmentsCollection);
    const assignments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, assignments };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateAssignment = async (assignmentId, updates) => {
  try {
    const assignmentRef = doc(db, "assignments", assignmentId);
    await updateDoc(assignmentRef, updates);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteAssignment = async (assignmentId) => {
  try {
    await deleteDoc(doc(db, "assignments", assignmentId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const subscribeToAssignments = (callback) => {
  return onSnapshot(assignmentsCollection, (snapshot) => {
    const assignments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(assignments);
  });
};
