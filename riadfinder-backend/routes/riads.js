const express = require('express');
const router = express.Router();

// Données fictives pour la démo
const riads = [
    {
        id: '1',
        name: 'Riad Yasmine Palace',
        city: 'Marrakech',
        region: 'Médina',
        price: 150,
        rating: 4.8,
        reviewCount: 127,
        image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791',
        amenities: ['Wifi', 'Piscine', 'Spa', 'Restaurant'],
        description: 'Magnifique riad traditionnel au cœur de la médina de Marrakech'
    },
    {
        id: '2',
        name: 'Riad Océan Bleu',
        city: 'Essaouira',
        region: 'Médina',
        price: 200,
        rating: 4.9,
        reviewCount: 156,
        image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9',
        amenities: ['Wifi', 'Terrasse', 'Vue mer', 'Restaurant'],
        description: 'Riad exceptionnel avec vue panoramique sur l\'océan Atlantique'
    }
];

// GET /api/riads
router.get('/', (req, res) => {
    const { city, minPrice, maxPrice } = req.query;

    let filteredRiads = riads;

    if (city) {
        filteredRiads = filteredRiads.filter(riad =>
            riad.city.toLowerCase().includes(city.toLowerCase())
        );
    }

    if (minPrice) {
        filteredRiads = filteredRiads.filter(riad => riad.price >= parseInt(minPrice));
    }

    if (maxPrice) {
        filteredRiads = filteredRiads.filter(riad => riad.price <= parseInt(maxPrice));
    }

    res.json({
        success: true,
        data: filteredRiads,
        count: filteredRiads.length
    });
});

// GET /api/riads/:id
router.get('/:id', (req, res) => {
    const riad = riads.find(r => r.id === req.params.id);

    if (!riad) {
        return res.status(404).json({
            success: false,
            message: 'Riad non trouvé'
        });
    }

    res.json({ success: true, data: riad });
});

module.exports = router;