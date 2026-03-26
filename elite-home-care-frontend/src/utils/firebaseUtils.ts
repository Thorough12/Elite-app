/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  UserCredential,
} from "firebase/auth";
import { auth } from "../config/firebase";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDocs,
  where,
} from "firebase/firestore";
import { db } from "../config/firebase";

/**
 * Adds a user to Firebase Auth if not existing, otherwise logs them in
 * @param userData User data (must include email and password)
 * @returns Promise resolving to the Firebase user object
 */
export const addOrLoginUserToFirebase = async (userData: {
  email: string;
  password: string;
}): Promise<UserCredential | null> => {
  try {
    // Step 1: Check if user exists in Firebase Auth
    const signInMethods = await fetchSignInMethodsForEmail(
      auth,
      userData.email
    );
    if (signInMethods.length === 0) {
      // User does not exist, create new user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );
      return userCredential;
    } else if (signInMethods.includes("password")) {
      // User exists with email/password, log them in
      const userCredential = await signInWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );
      return userCredential;
    } else {
      // User exists, but not with email/password
      console.error(
        `User exists with different sign-in method: ${signInMethods.join(", ")}`
      );
      // Do not throw, just return null silently
      return null;
    }
  } catch (error) {
    console.error("Error in addOrLoginUserToFirebase:", error);
    return null;
  }
};

/**
 * Signs out the current user from Firebase Authentication
 */
export const signOutFromFirebase = async (): Promise<void> => {
  try {
    await auth.signOut();
    console.log("User signed out from Firebase");
  } catch (error) {
    console.error("Error signing out from Firebase:", error);
  }
};

/**
 * Get or create a one-to-one conversation between two users
 */
export const getOrCreateConversation = async (
  userId1: string,
  userId2: string
) => {
  // Sort user IDs to ensure unique conversation for any pair
  const participants = [userId1, userId2].sort();
  const conversationsRef = collection(db, "conversations");
  const q = query(conversationsRef, where("participants", "==", participants));
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    // Conversation exists
    return snapshot.docs[0].id;
  } else {
    // Create new conversation
    const docRef = await addDoc(conversationsRef, {
      participants,
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }
};

/**
 * Send a message in a conversation
 */
export const sendMessage = async (
  conversationId: string,
  senderId: string,
  text: string
) => {
  const messagesRef = collection(
    db,
    "conversations",
    conversationId,
    "messages"
  );
  await addDoc(messagesRef, {
    senderId,
    text,
    createdAt: serverTimestamp(),
  });
  // Optionally update lastMessage and updatedAt in conversation
  await setDoc(
    doc(db, "conversations", conversationId),
    {
      lastMessage: { senderId, text, createdAt: serverTimestamp() },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
};

/**
 * Listen for new messages in a conversation (real-time)
 */
export const listenForMessages = (
  conversationId: string,
  callback: (messages: any[]) => void
) => {
  const messagesRef = collection(
    db,
    "conversations",
    conversationId,
    "messages"
  );
  const q = query(messagesRef, orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(messages);
  });
};
