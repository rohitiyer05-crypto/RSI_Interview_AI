import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBFriNb1BYe6LqPRtygqZu9Cgq0ZV3kIO8",
  authDomain: "aipreparation.firebaseapp.com",
  projectId: "aipreparation",
  storageBucket: "aipreparation.firebasestorage.app",
  messagingSenderId: "291674057565",
  appId: "1:291674057565:web:63c59775b35de6a811d6b4",
  measurementId: "G-MRMR5NMTHV"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);