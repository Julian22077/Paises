import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyDiIZ3KwTZY_zrYlT6VJre1zKnuHyzKSaA",
  authDomain: "paisesapi-7ea12.firebaseapp.com",
  projectId: "paisesapi-7ea12",
  storageBucket: "paisesapi-7ea12.firebasestorage.app",
  messagingSenderId: "824999788817",
  appId: "1:824999788817:web:1c481443bce5fdbe50ccb0"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export { auth, db };