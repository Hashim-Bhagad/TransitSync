import admin from "firebase-admin";
import dotenv from "dotenv";

import { readFile } from 'fs/promises';
dotenv.config();

// Attempt to parse the service account file
let serviceAccount;
try {
    // Note: Since we use ES modules, we should import the JSON properly 
    // or just require it using createRequire, or better yet just read it.
    
    const fileUrl = new URL('../../firebase-service-account.json', import.meta.url);
    const fileContent = await readFile(fileUrl, 'utf8');
    serviceAccount = JSON.parse(fileContent);
} catch (e) {
    console.warn("⚠️ Could not load firebase-service-account.json. Please ensure it exists for production.");
}

const firebaseConfig = {
    credential: serviceAccount ? admin.credential.cert(serviceAccount) : admin.credential.applicationDefault(),
    databaseURL: process.env.FIREBASE_DATABASE_URL,
    projectId: process.env.FIREBASE_PROJECT_ID
};

try {
    admin.initializeApp(firebaseConfig);
    console.log("Firebase Admin initialized successfully.");
} catch (error) {
    if (!/already exists/.test(error.message)) {
        console.error("Firebase Admin initialization error", error.stack);
    }
}

export const db = admin.database();
export const auth = admin.auth();
export default admin;
