import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCZF3O452iCKiQIy4lDXzSo9BSHoTvPmKI",
  authDomain: "admin-defect.firebaseapp.com",
  databaseURL: "https://admin-defect-default-rtdb.firebaseio.com",
  projectId: "admin-defect",
  storageBucket: "admin-defect.firebasestorage.app",
  messagingSenderId: "650902788985",
  appId: "1:650902788985:web:441860d067611d63b0eda8",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;


