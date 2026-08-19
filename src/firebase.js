import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCyvB52JIZDIYL3pkEurIjRgWmUXGHjL9E",
  authDomain: "dashboard-34807.firebaseapp.com",
  projectId: "dashboard-34807",
  storageBucket: "dashboard-34807.firebasestorage.app",
  messagingSenderId: "532435697155",
  appId: "1:532435697155:web:b52b08bf53a7aeae371836",
  measurementId: "G-SV3LV8KCLR"
};
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);