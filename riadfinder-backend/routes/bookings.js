const express = require('express');
const router = express.Router();

// Simulation de base de données des réservations
let bookings = [];

// POST /api/bookings
router.post('/', (req, res) => {
    const booking = {
        id: Date.now().toString(),
        ...req.body,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };

    bookings.push(booking);

    res.json({
        success: true,
        data: booking,
        message: 'Réservation créée avec succès'
    });
});

// GET /api/bookings
router.get('/', (req, res) => {
    res.json({
        success: true,
        data: bookings,
        count: bookings.length
    });
});

module.exports = router;