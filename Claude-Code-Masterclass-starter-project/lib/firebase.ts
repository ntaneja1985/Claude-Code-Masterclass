import { initializeApp, getApps, getApp } from "firebase/app"

const firebaseConfig = {
  apiKey: "AIzaSyBUqzgNX5GMT0ffnI1_GlnjQYB05dMjN_I",
  authDomain: "pocket-heist-app-198509.firebaseapp.com",
  projectId: "pocket-heist-app-198509",
  storageBucket: "pocket-heist-app-198509.firebasestorage.app",
  messagingSenderId: "436486757064",
  appId: "1:436486757064:web:0483026edf2b2e907663fd"
}

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig)
