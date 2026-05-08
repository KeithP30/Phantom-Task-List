// src/services/authService.js

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth } from './firebase';

// ── REGISTER ────────────────────────────────────────────────
export const registerUser = async (email, password, displayName) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Tambahkan display name ke profile
    await updateProfile(userCredential.user, { displayName });
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: getFriendlyError(error.code) };
  }
};

// ── LOGIN ────────────────────────────────────────────────────
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    return { success: false, error: getFriendlyError(error.code) };
  }
};

// ── LOGOUT ──────────────────────────────────────────────────
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ── AUTH STATE LISTENER ──────────────────────────────────────
export const subscribeToAuthState = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// ── HELPER: Terjemahkan error code Firebase ke Bahasa Indonesia
const getFriendlyError = (code) => {
  const errors = {
    'auth/email-already-in-use': 'Email sudah terdaftar.',
    'auth/invalid-email': 'Format email tidak valid.',
    'auth/weak-password': 'Password minimal 6 karakter.',
    'auth/user-not-found': 'Email tidak ditemukan.',
    'auth/wrong-password': 'Password salah.',
    'auth/invalid-credential': 'Email atau password salah.',
    'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
    'auth/network-request-failed': 'Tidak ada koneksi internet.',
  };
  return errors[code] || 'Terjadi kesalahan. Silakan coba lagi.';
};
