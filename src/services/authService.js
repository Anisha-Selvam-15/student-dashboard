import { auth } from "../firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  signOut 
} from "firebase/auth";
import { logger } from "../firebaseLogger";

export const loginUser = async (email, password) => {
  try {
    logger.info('AUTH', 'Attempting login', { email });
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    logger.success('AUTH', 'Login successful', { uid: userCredential.user.uid, email });
    return { success: true, user: userCredential.user };
  } catch (error) {
    logger.error('AUTH', 'Login failed', error);
    return { success: false, error: error.message };
  }
};

export const registerUser = async (email, password) => {
  try {
    logger.info('AUTH', 'Attempting registration', { email });
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    logger.success('AUTH', 'Registration successful', { uid: userCredential.user.uid, email });
    return { success: true, user: userCredential.user };
  } catch (error) {
    logger.error('AUTH', 'Registration failed', error);
    return { success: false, error: error.message };
  }
};

export const resetPassword = async (email) => {
  try {
    logger.info('AUTH', 'Sending password reset email', { email });
    await sendPasswordResetEmail(auth, email);
    logger.success('AUTH', 'Password reset email sent', { email });
    return { success: true };
  } catch (error) {
    logger.error('AUTH', 'Password reset failed', error);
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    logger.info('AUTH', 'Attempting logout');
    await signOut(auth);
    logger.success('AUTH', 'Logout successful');
    return { success: true };
  } catch (error) {
    logger.error('AUTH', 'Logout failed', error);
    return { success: false, error: error.message };
  }
};
