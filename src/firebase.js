import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBxvDykSRKjzY9VwaOh12uSfeQxK1IcArU",
  authDomain: "tree-decoration-app.firebaseapp.com",
  projectId: "tree-decoration-app",
  storageBucket: "tree-decoration-app.firebasestorage.app",
  messagingSenderId: "830136299534",
  appId: "1:830136299534:web:a5ef99728d04c2b2750c5f",
  measurementId: "G-BGYNS48K31",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
