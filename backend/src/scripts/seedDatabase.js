import admin from 'firebase-admin';
import { readFile } from 'fs/promises';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Ensures that the data is imported securely into Firebase RTDB
 * and format aligns with the frontend's expected structure.
 */
async function seedDatabase() {
    try {
        console.log("Loading Service Account Key...");
        const serviceAccountUrl = new URL('../../firebase-service-account.json', import.meta.url);
        const serviceAccount = JSON.parse(await readFile(serviceAccountUrl, 'utf8'));

        if (!admin.apps.length) {
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });
        }
        
        const db = admin.database();

        console.log("Loading Seed Data...");
        const seedUrl = new URL('../../seed.json', import.meta.url);
        const seedData = JSON.parse(await readFile(seedUrl, 'utf8'));

        // The frontend looks for devices/{deviceId}/state for map locations
        // We will merge the 'vehicles' data into 'devices.state' for compatibility
        if (seedData.vehicles && seedData.devices) {
            Object.keys(seedData.vehicles).forEach(deviceId => {
                if (!seedData.devices[deviceId]) {
                    seedData.devices[deviceId] = {};
                }
                const vehicleStatus = seedData.vehicles[deviceId];
                
                // Map the old seed 'vehicles' format to the new 'state' format expected by the hook
                seedData.devices[deviceId].state = {
                    lat: vehicleStatus.latitude,
                    lng: vehicleStatus.longitude,
                    speed: vehicleStatus.speed,
                    passenger_count: 24, // Mock
                    timestamp: vehicleStatus.timestamp
                };
            });
        }

        console.log("Overwriting Realtime Database with merged seed data...");
        await db.ref('/').set(seedData);

        console.log("Database Seeded Successfully! The buses should now appear on the map.");
        process.exit(0);

    } catch (error) {
        console.error("Critical error during database seeding:", error);
        process.exit(1);
    }
}

seedDatabase();
