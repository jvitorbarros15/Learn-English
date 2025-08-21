import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCfaZ3WX4PQke5lvZMnEodl7-uJkj0k8Kk",
  authDomain: "learning-english-jao.firebaseapp.com",
  projectId: "learning-english-jao",
  storageBucket: "learning-english-jao.firebasestorage.app",
  messagingSenderId: "538157552836",
  appId: "1:538157552836:web:e55c2748d366e2633ee591",
  measurementId: "G-HFKGXHK31V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Configure auth with custom settings
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;
