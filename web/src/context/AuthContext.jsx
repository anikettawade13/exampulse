import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../firebase";

const AuthContext = createContext(null);

export const TARGET_EXAM_OPTIONS = [
  "SEBI Grade A (IT)",
  "IBPS SO (IT)",
  "NIC Scientific/Tech Asst",
  "RBI Grade B",
  "NABARD Grade A",
  "LIC AAO",
  "Banking/RBI",
  "UPSC CSE",
  "SSC CGL/CHSL",
  "State PSC",
];

function formatAuthError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password. Please check your credentials and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 6 characters with letters and numbers.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a minute before trying again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled before completion.";
    case "auth/popup-blocked":
      return "Sign-in popup was blocked by your browser. Please allow popups for this site.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase Authentication Console yet.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return err?.message || "Authentication failed. Please try again.";
  }
}

async function hydrateUserProfile(firebaseUser, fallbackExtras = {}) {
  const baseProfile = {
    uid: firebaseUser.uid,
    name:
      firebaseUser.displayName ||
      fallbackExtras.name ||
      firebaseUser.email?.split("@")[0] ||
      "Aspirant",
    email: firebaseUser.email || "",
    photoURL: firebaseUser.photoURL || "",
    emailVerified: Boolean(firebaseUser.emailVerified),
    targetExam: fallbackExtras.targetExam || "SEBI Grade A (IT)",
    role: "aspirant",
  };

  try {
    const userRef = doc(db, "users", firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        ...baseProfile,
        name: data.name || baseProfile.name,
        targetExam: data.targetExam || baseProfile.targetExam,
        role: data.role || "aspirant",
      };
    }

    await setDoc(
      userRef,
      {
        name: baseProfile.name,
        email: baseProfile.email,
        photoURL: baseProfile.photoURL,
        targetExam: baseProfile.targetExam,
        role: "aspirant",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("Could not sync user profile with Firestore:", err);
  }

  return baseProfile;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const profile = await hydrateUserProfile(firebaseUser);
      setUser(profile);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async ({ email, password }) => {
    if (!email?.trim() || !password) {
      throw new Error("Email and password are required.");
    }
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );
      const profile = await hydrateUserProfile(cred.user);
      setUser(profile);
      return profile;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const signup = async ({
    name,
    email,
    password,
    targetExam = "SEBI Grade A (IT)",
  }) => {
    const cleanName = name?.trim();
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      throw new Error("Full name, email, and password are required.");
    }
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }

    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      await updateProfile(cred.user, { displayName: cleanName });

      // Send verification email in background without blocking signup
      sendEmailVerification(cred.user).catch(() => {});

      const profile = await hydrateUserProfile(cred.user, {
        name: cleanName,
        targetExam,
      });

      try {
        await setDoc(
          doc(db, "users", cred.user.uid),
          {
            name: cleanName,
            email: cleanEmail,
            targetExam,
            role: "aspirant",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        console.warn("Profile save warning:", err);
      }

      setUser(profile);
      return profile;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await hydrateUserProfile(cred.user);
      setUser(profile);
      return profile;
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const resetPassword = async (email) => {
    if (!email?.trim()) {
      throw new Error("Enter your registered email address first.");
    }
    try {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const updateTargetExam = async (nextExam) => {
    if (!user?.uid || !nextExam) return;
    setUser((prev) => (prev ? { ...prev, targetExam: nextExam } : prev));
    try {
      await setDoc(
        doc(db, "users", user.uid),
        { targetExam: nextExam, updatedAt: serverTimestamp() },
        { merge: true }
      );
    } catch (err) {
      console.warn("Could not save targetExam to Firestore:", err);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        signup,
        loginWithGoogle,
        resetPassword,
        updateTargetExam,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
