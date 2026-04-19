import express from 'express';
import { db } from '../config/firebase.js';
import { findNearestStop, findRoutes } from '../services/route.js';

const router = express.Router();

// List all active routes
router.get('/', async (req, res) => {
    try {
        const snapshot = await db.ref('routes').once('value');
        if (!snapshot.exists()) return res.json({});
        
        const routes = snapshot.val();
        // filter active only if needed
        res.json(routes);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch routes' });
    }
});

// Get detailed route info
router.get('/:id', async (req, res) => {
    try {
        const snapshot = await db.ref(`routes/${req.params.id}`).once('value');
        if (!snapshot.exists()) return res.status(404).json({ error: 'Route not found' });
        res.json(snapshot.val());
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch route' });
    }
});

// Route search
router.post('/search', async (req, res) => {
    try {
        const { start_coords, end_coords } = req.body;
        if (!start_coords || !end_coords) {
            return res.status(400).json({ error: 'Missing start or end coordinates' });
        }

        const snapshot = await db.ref('routes').once('value');
        const allRoutes = snapshot.val() || {};

        const routes = await findRoutes(start_coords, end_coords, allRoutes);
        res.json({ results: routes });
    } catch (error) {
        res.status(500).json({ error: 'Route search failed', details: error.message });
    }
});

// Nearest stop
router.post('/nearest-stop', async (req, res) => {
    try {
        const { lat, lng } = req.body;
        if (!lat || !lng) return res.status(400).json({ error: 'Missing coordinates' });

        const snapshot = await db.ref('routes').once('value');
        const allRoutes = snapshot.val() || {};
        
        const nearest = await findNearestStop(lat, lng, allRoutes);
        res.json({ nearest });
    } catch (error) {
        res.status(500).json({ error: 'Nearest stop detection failed' });
    }
});

export default router;
