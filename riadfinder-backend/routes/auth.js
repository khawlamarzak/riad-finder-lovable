const express = require('express');
const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email et mot de passe requis'
        });
    }

    // Simulation d'authentification (remplacer par vraie logique)
    const user = {
        id: '1',
        name: email.split('@')[0],
        email: email
    };

    res.json({
        success: true,
        user,
        token: 'demo-jwt-token-' + Date.now()
    });
});

// POST /api/auth/register
router.post('/register', (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Tous les champs sont requis'
        });
    }

    const user = {
        id: Date.now().toString(),
        name,
        email
    };

    res.json({
        success: true,
        user,
        token: 'demo-jwt-token-' + Date.now()
    });
});

module.exports = router;