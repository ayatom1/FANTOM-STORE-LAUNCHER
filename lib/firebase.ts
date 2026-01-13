import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyABcNDedV9lLWdmDT2gO7eyiLS9cEb2IQs",
    authDomain: "fantom-store.firebaseapp.com",
    projectId: "fantom-store",
    storageBucket: "fantom-store.firebasestorage.app",
    messagingSenderId: "880203852980",
    appId: "1:880203852980:web:11265951604aaf9429bbe1",
    measurementId: "G-FKZ00BL5LJ"
};

// Initialize Firebase (Singleton pattern)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const storage = getStorage(app);

let analytics;
// Initialize analytics only on client side
if (typeof window !== "undefined") {
    isSupported().then((supported) => {
        if (supported) {
            analytics = getAnalytics(app);
        }
    });
}

export { app, db, storage, analytics };
