import express from 'express';
import { db } from '../config/firebase.js';

const router = express.Router();

router.get('/routes', async (req, res) => {
    try {
        const snapshot = await db.ref('routes').once('value');
        if (!snapshot.exists()) {
            return res.json({});
        }
        res.json(snapshot.val());
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch routes', details: error.message });
    }
});

router.post('/routes', async (req, res) => {
    try {
        const { name, origin, destination, path, stops } = req.body;
        const newRouteRef = db.ref('routes').push();
        const routeData = { name, origin, destination, path, stops, is_active: true };
        await newRouteRef.set(routeData);
        res.status(201).json({ id: newRouteRef.key, ...routeData });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create route', details: error.message });
    }
});

router.put('/routes/:id', async (req, res) => {
    try {
        const routeId = req.params.id;
        await db.ref(`routes/${routeId}`).update(req.body);
        res.json({ message: 'Route updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update route', details: error.message });
    }
});

router.delete('/routes/:id', async (req, res) => {
    try {
        const routeId = req.params.id;
        // deactivate instead of deleting to preserve history
        await db.ref(`routes/${routeId}`).update({ is_active: false });
        res.json({ message: 'Route deactivated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete route', details: error.message });
    }
});

router.get('/drivers', async (req, res) => {
    try {
        const snapshot = await db.ref('drivers').once('value');
        res.json(snapshot.val() || {});
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch drivers', details: error.message });
    }
});

router.put('/drivers/:id', async (req, res) => {
    try {
        await db.ref(`drivers/${req.params.id}`).update(req.body);
        res.json({ message: 'Driver updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update driver', details: error.message });
    }
});

router.get('/vehicles', async (req, res) => {
    try {
        const snapshot = await db.ref('vehicles').once('value');
        res.json(snapshot.val() || {});
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch vehicles', details: error.message });
    }
});

router.get('/trip-history', async (req, res) => {
    try {
        const snapshot = await db.ref('trip_history').once('value');
        res.json(snapshot.val() || {});
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch trip history', details: error.message });
    }
});

router.get('/analytics', async (req, res) => {
    try {
        const snapshot = await db.ref('trip_history').once('value');
        const history = snapshot.val() || {};
        
        const trips = Object.values(history);
        const totalTrips = trips.length;
        // Simple mock analytics
        res.json({
            total_trips: totalTrips,
            active_vehicles: 5,
            avg_speed: 45.2,
            on_time_percentage: 92.5
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch analytics', details: error.message });
    }
});

export default router;
