// ============================================
// FIREBASE CONFIGURATION - ANONANG NHS
// ============================================
// 1. Go to https://console.firebase.google.com/
// 2. Create new project (e.g., "anonang-nhs-logbook")
// 3. Enable Authentication: Email/Password
// 4. Create Firestore Database
// 5. Copy config from Project Settings > General > Your apps > Web
// ============================================

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Enable offline persistence
db.enablePersistence({ synchronizeTabs: true })
    .catch((err) => {
        if (err.code === 'failed-precondition') {
            console.warn('Multiple tabs open.');
        } else if (err.code === 'unimplemented') {
            console.warn('Browser does not support offline persistence.');
        }
    });
