import { initializeApp } from "firebase/app";
import { getAuth,GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDeEk1-8Bb6W62sXbnhx51AQ3_k_9KQT8w",
  authDomain: "chat-app-dad5e.firebaseapp.com",
  projectId: "chat-app-dad5e",
  storageBucket: "chat-app-dad5e.firebasestorage.app",
  messagingSenderId: "698157410995",
  appId: "1:698157410995:web:9e123f66d90c6502c81ec6"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider =
  new GoogleAuthProvider();

export default app;