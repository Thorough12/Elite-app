import { useState, useCallback } from 'react';
import {
    GoogleAuthProvider,
    getAuth,
    signInWithCredential,
    User,
} from '@react-native-firebase/auth';

import GoogleSignin from '../../Adapter/firebase/config';
interface UseGoogleSignInReturn {
    signInWithGoogle: () => Promise<User | void>;
    loading: boolean;
    success: boolean;
    error: Error | null;
    firebaseIdToken: string | null;
    user: User | null;
}

export function useGoogleSignIn(): UseGoogleSignInReturn & {
  signOutFromGoogle: () => Promise<void>;
} {
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [firebaseIdToken, setFirebaseIdToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const signInWithGoogle = useCallback(async (): Promise<User | void> => {
    setLoading(true);
    setSuccess(false);
    setError(null);

    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const signInResult = await GoogleSignin.signIn();

      const idToken: string | undefined =
        signInResult?.data?.idToken || signInResult?.idToken;

      if (!idToken) {
        throw new Error('No ID token found from Google Sign-In');
      }

      const googleCredential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(getAuth(), googleCredential);

      const firebaseToken = await userCredential.user.getIdToken();
      setFirebaseIdToken(firebaseToken);
      setUser(userCredential.user);
      setSuccess(true);
      return userCredential.user;
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Add this function to log out completely
  const signOutFromGoogle = useCallback(async () => {
    try {
      await getAuth().signOut();
      await GoogleSignin.signOut();

      setFirebaseIdToken(null);
      setUser(null);
      setSuccess(false);
      setError(null);
    } catch (err) {
      console.error("Google logout failed:", err);
    }
  }, []);

  return {
    signInWithGoogle,
    signOutFromGoogle,
    loading,
    success,
    error,
    firebaseIdToken,
    user,
  };
}
