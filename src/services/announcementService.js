import { db } from "../firebase";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, onSnapshot } from "firebase/firestore";

const announcementsCollection = collection(db, "announcements");

export const createAnnouncement = async (announcementData) => {
  try {
    const docRef = await addDoc(announcementsCollection, {
      ...announcementData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAllAnnouncements = async () => {
  try {
    const querySnapshot = await getDocs(announcementsCollection);
    const announcements = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return { success: true, announcements };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateAnnouncement = async (announcementId, updates) => {
  try {
    const announcementRef = doc(db, "announcements", announcementId);
    await updateDoc(announcementRef, updates);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const deleteAnnouncement = async (announcementId) => {
  try {
    await deleteDoc(doc(db, "announcements", announcementId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const subscribeToAnnouncements = (callback) => {
  return onSnapshot(announcementsCollection, (snapshot) => {
    const announcements = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(announcements);
  });
};
