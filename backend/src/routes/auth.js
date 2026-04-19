import express from 'express';
import { auth, db } from '../config/firebase.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

/**
 * Sync user to Realtime DB after successful signup on frontend
 * Creates the initial profile
 */
router.post('/signup', verifyToken, async (req, res) => {
    try {
        const { uid, email } = req.user;
        const { name, phone, role } = req.body; // role requested

        if (!['user', 'driver', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role requested' });
        }

        // Set custom claims in Firebase Auth
        await auth.setCustomUserClaims(uid, { role });

        // Save profile in realtime DB (split purely by role)
        let collection = 'users';
        if (role === 'driver') collection = 'drivers';
        if (role === 'admin') collection = 'admins';
        
        const userRef = db.ref(`${collection}/${uid}`);
        
        await userRef.set({
            id: uid,
            name: name || '',
            email: email,
            phone: phone || '',
            role: role,
            created_at: new Date().toISOString(),
            status: 'active'
        });

        res.status(201).json({ message: 'User registered and roles assigned successfully', role });
    } catch (error) {
        console.error('Error in /signup', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

/**
 * Retrieve user profile
 */
router.get('/profile', verifyToken, async (req, res) => {
    try {
        const { uid, role } = req.user;
        let userData = {};

        if (role === 'admin') {
            const snap = await db.ref(`admins/${uid}`).once('value');
            userData = snap.val() || {};
        } else if (role === 'driver') {
            const snap = await db.ref(`drivers/${uid}`).once('value');
            userData = snap.val() || {};
        } else {
            const snap = await db.ref(`users/${uid}`).once('value');
            userData = snap.val() || {};
        }

        if (!userData) {
            return res.status(404).json({ error: 'User profile not found' });
        }

        res.status(200).json({ profile: userData });
    } catch (error) {
        console.error('Error fetching profile', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;
