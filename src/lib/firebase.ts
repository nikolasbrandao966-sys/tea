"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Configuração do Firebase da República de Altávia (Realtime Database)
const firebaseConfig = {
  apiKey: "AIzaSyDJ_eZ66s9XEXabIft00XqexAfln1VVfuw",
  authDomain: "texnk-87824.firebaseapp.com",
  databaseURL: "https://texnk-87824-default-rtdb.firebaseio.com",
  projectId: "texnk-87824",
  storageBucket: "texnk-87824.firebasestorage.app",
  messagingSenderId: "779926061521",
  appId: "1:779926061521:web:ef0cc574a719f0a682a0f0",
  measurementId: "G-EKQEZZP9JG",
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getDatabase(app);
