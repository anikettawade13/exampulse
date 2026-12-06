import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCnUrf3SDlrfJ5BpEZdPjE40C8EI3yyLPo",
  authDomain: "exampulse-465c1.firebaseapp.com",
  projectId: "exampulse-465c1",
  storageBucket: "exampulse-465c1.firebasestorage.app",
  messagingSenderId: "778354388558",
  appId: "1:778354388558:web:512a92cab8944b889edd1f",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);