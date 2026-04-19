import express from 'express';
import { db } from '../config/firebase.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);
router.use(requireRole('driver'));

// Get driver profile
router.get('/profile', async (req, res) => {
    try {
        const uid = req.user.uid;
        const snapshot = await db.ref(`drivers/${uid}`).once('value');
        if (!snapshot.exists()) {
            return res.status(404).json({ error: 'Driver profile not found' });
        }
        res.json({ id: uid, ...snapshot.val() });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch driver profile', details: error.message });
    }
});

// Update driver profile
router.put('/profile', async (req, res) => {
    try {
        const uid = req.user.uid;
        const updates = req.body;
        await db.ref(`drivers/${uid}`).update(updates);
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile', details: error.message });
    }
});

// Start a trip
router.post('/start-trip', async (req, res) => {
    try {
        const { device_id, route_id, bus_number, start_location, end_location } = req.body;
        if (!device_id || !route_id || !bus_number) {
            return res.status(400).json({ error: 'Missing required configuration fields' });
        }

        const configRef = db.ref(`devices/${device_id}/config`);
        await configRef.set({
            logged_in: true,
            driver_id: req.user.uid,
            route_id,
            bus_number,
            start_location,
            end_location,
            start_time: new Date().toISOString()
        });

        res.json({ message: 'Trip started successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to start trip', details: error.message });
    }
});

// End a trip
router.post('/end-trip', async (req, res) => {
    try {
        const { device_id } = req.body;
        if (!device_id) {
            return res.status(400).json({ error: 'Device ID required' });
        }

        const configRef = db.ref(`devices/${device_id}/config`);
        const snapshot = await configRef.once('value');
        if (!snapshot.exists()) {
            return res.status(404).json({ error: 'No active trip found for this device' });
        }

        const tripData = snapshot.val();
        if (tripData.driver_id !== req.user.uid) {
            return res.status(403).json({ error: 'You did not start this trip' });
        }

        // Save to trip history
        const historyRef = db.ref('trip_history').push();
        await historyRef.set({
            ...tripData,
            end_time: new Date().toISOString()
        });

        // Clear device config
        await configRef.set({
            logged_in: false,
            driver_id: null,
            route_id: null,
            bus_number: null
        });

        res.json({ message: 'Trip ended successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to end trip', details: error.message });
    }
});

// Get active trip details
router.get('/active-trip', async (req, res) => {
    try {
        const deviceId = req.query.device_id;
        if (!deviceId) return res.status(400).json({ error: 'Device ID required' });

        const snapshot = await db.ref(`devices/${deviceId}/config`).once('value');
        if (!snapshot.exists()) {
            return res.json({ active: false });
        }
        res.json({ active: true, ...snapshot.val() });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch active trip' });
    }
});

export default router;
