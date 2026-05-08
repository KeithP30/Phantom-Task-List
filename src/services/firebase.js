// src/services/firebase.js
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBokLUeFoxhtGFkF-gV1F9Gqwh2JvO33rI",
  authDomain: "persweather-2b6aa.firebaseapp.com",
  projectId: "persweather-2b6aa",
  storageBucket: "persweather-2b6aa.firebasestorage.app",
  messagingSenderId: "492047631841",
  appId: "1:492047631841:web:9351b9797c9463ac16bea0",
  measurementId: "G-WHJDKY1J3L"
};

// Guard: cegah double-init saat hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Guard untuk auth juga
export const auth = (() => {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    return getAuth(app);
  }
})();

export const db = getFirestore(app);
export default app;
