import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const googleProvider = new GoogleAuthProvider();

  const signup = async (email, password, name) => {
    try {
      setLoading(true);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user profile in Firestore
      await setDoc(doc(db, 'users', result.user.uid), {
        name: name,
        email: email,
        level: 'beginner',
        points: 0,
        streak: 0,
        totalStudyTime: 0,
        createdAt: new Date(),
        lastLogin: new Date()
      });

      // Mark this as a new user for the placement test popup
      sessionStorage.setItem(`newUser_${result.user.uid}`, 'true');
      
      setCurrentUser(result.user);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const login = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      
      // Check if this is a new Google user
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      
      if (!userDoc.exists()) {
        // Create profile for new Google user
        await setDoc(doc(db, 'users', result.user.uid), {
          name: result.user.displayName || 'Usuário',
          email: result.user.email,
          level: 'beginner',
          points: 0,
          streak: 0,
          totalStudyTime: 0,
          createdAt: new Date(),
          lastLogin: new Date()
        });

        // Mark this as a new user for the placement test popup
        sessionStorage.setItem(`newUser_${result.user.uid}`, 'true');
      } else {
        // Update last login for existing user
        await updateDoc(doc(db, 'users', result.user.uid), {
          lastLogin: new Date()
        });
      }
      
      setCurrentUser(result.user);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    return signOut(auth);
  };

  async function getUserData(uid) {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    signInWithGoogle,
    logout,
    getUserData
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
