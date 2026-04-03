import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDhe_67ik-tgOK_YjLWcIYR752BaFfNWlY",
  authDomain: "spot-my-seat.firebaseapp.com",
  projectId: "spot-my-seat",
  storageBucket: "spot-my-seat.firebasestorage.app",
  messagingSenderId: "275753789529",
  appId: "1:275753789529:web:32ac416497dcf68fc5e948"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);