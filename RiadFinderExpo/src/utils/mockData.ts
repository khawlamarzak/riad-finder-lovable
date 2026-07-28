// src/utils/mockData.ts - Version enrichie
export interface Riad {
    id: string;
    name: string;
    city: string;
    region: string;
    price: number;
    rating: number;
    reviewCount: number;
    image: string;
    amenities: string[];
    description: string;
    rooms: RoomType[];
}

export interface RoomType {
    id: string;
    name: string;
    price: number;
    capacity: number;
    amenities: string[];
    available: boolean;
}

export const mockRiads: Riad[] = [
    {
        id: '1',
        name: 'Riad Yasmine Palace',
        city: 'Marrakech',
        region: 'Médina',
        price: 150,
        rating: 4.8,
        reviewCount: 127,
        image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-4.0.3&auto=format&fit=crop&w=1032&q=80',
        amenities: ['Wifi', 'Piscine', 'Spa', 'Restaurant', 'Climatisation', 'Parking'],
        description: 'Un magnifique riad traditionnel au cœur de la médina de Marrakech, offrant une expérience authentique avec tout le confort moderne. Décoré avec des zellige traditionnels et des jardins luxuriants.',
        rooms: [
            {
                id: '1a',
                name: 'Chambre Deluxe',
                price: 150,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Minibar', 'Wifi'],
                available: true,
            },
            {
                id: '1b',
                name: 'Suite Royale',
                price: 250,
                capacity: 4,
                amenities: ['Climatisation', 'TV', 'Minibar', 'Terrasse privée', 'Baignoire'],
                available: true,
            },
        ],
    },
    {
        id: '2',
        name: 'Riad Atlas Authentique',
        city: 'Fès',
        region: 'Médina',
        price: 120,
        rating: 4.5,
        reviewCount: 89,
        image: 'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?ixlib=rb-4.0.3&auto=format&fit=crop&w=1035&q=80',
        amenities: ['Wifi', 'Restaurant', 'Parking', 'Jardins', 'Hammam'],
        description: 'Riad traditionnel fassi restauré avec soin, préservant l\'architecture authentique tout en offrant le confort moderne. Situé dans la médina historique de Fès.',
        rooms: [
            {
                id: '2a',
                name: 'Chambre Standard',
                price: 120,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Wifi'],
                available: true,
            },
            {
                id: '2b',
                name: 'Chambre Familiale',
                price: 180,
                capacity: 4,
                amenities: ['Climatisation', 'TV', 'Wifi', 'Balcon'],
                available: true,
            },
        ],
    },
    {
        id: '3',
        name: 'Riad Océan Bleu',
        city: 'Essaouira',
        region: 'Médina',
        price: 200,
        rating: 4.9,
        reviewCount: 156,
        image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1149&q=80',
        amenities: ['Wifi', 'Terrasse', 'Vue mer', 'Restaurant', 'Spa', 'Piscine'],
        description: 'Riad exceptionnel avec vue panoramique sur l\'océan Atlantique. Architecture mauresque rénovée avec goût, offrant une expérience unique face à la mer.',
        rooms: [
            {
                id: '3a',
                name: 'Chambre Vue Mer',
                price: 200,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Vue mer', 'Balcon', 'Minibar'],
                available: true,
            },
            {
                id: '3b',
                name: 'Suite Océan',
                price: 320,
                capacity: 4,
                amenities: ['Climatisation', 'TV', 'Vue mer', 'Terrasse privée', 'Jacuzzi'],
                available: true,
            },
        ],
    },
    {
        id: '4',
        name: 'Riad Sahara Doré',
        city: 'Ouarzazate',
        region: 'Centre-ville',
        price: 100,
        rating: 4.3,
        reviewCount: 67,
        image: 'https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
        amenities: ['Wifi', 'Piscine', 'Restaurant', 'Excursions', 'Climatisation'],
        description: 'Point de départ idéal pour explorer le désert du Sahara. Architecture berbère authentique dans un cadre exceptionnel aux portes du désert.',
        rooms: [
            {
                id: '4a',
                name: 'Chambre Berbère',
                price: 100,
                capacity: 2,
                amenities: ['Climatisation', 'Décoration berbère', 'Wifi'],
                available: true,
            },
            {
                id: '4b',
                name: 'Suite Désert',
                price: 160,
                capacity: 3,
                amenities: ['Climatisation', 'Décoration berbère', 'Terrasse', 'Wifi'],
                available: true,
            },
        ],
    },
    {
        id: '5',
        name: 'Riad Chefchaouen Bleu',
        city: 'Chefchaouen',
        region: 'Médina bleue',
        price: 130,
        rating: 4.7,
        reviewCount: 94,
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1171&q=80',
        amenities: ['Wifi', 'Terrasse', 'Vue montagnes', 'Restaurant', 'Jardin'],
        description: 'Riad authentique dans la célèbre ville bleue du Maroc. Architecture traditionnelle rifaine avec une vue imprenable sur les montagnes du Rif.',
        rooms: [
            {
                id: '5a',
                name: 'Chambre Bleue',
                price: 130,
                capacity: 2,
                amenities: ['Climatisation', 'Décoration traditionnelle', 'Vue médina', 'Wifi'],
                available: true,
            },
        ],
    },
    {
        id: '6',
        name: 'Riad Casablanca Moderne',
        city: 'Casablanca',
        region: 'Centre-ville',
        price: 180,
        rating: 4.6,
        reviewCount: 112,
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
        amenities: ['Wifi', 'Spa', 'Restaurant', 'Salle de sport', 'Business Center'],
        description: 'Riad moderne au cœur de Casablanca, alliant style contemporain et touches traditionnelles. Parfait pour les voyages d\'affaires et de loisirs.',
        rooms: [
            {
                id: '6a',
                name: 'Chambre Business',
                price: 180,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Bureau', 'Wifi', 'Minibar'],
                available: true,
            },
            {
                id: '6b',
                name: 'Suite Executive',
                price: 280,
                capacity: 3,
                amenities: ['Climatisation', 'TV', 'Bureau', 'Salon', 'Wifi', 'Minibar'],
                available: true,
            },
        ],
    },
    {
        id: '7',
        name: 'Riad Rabat Royal',
        city: 'Rabat',
        region: 'Kasbah des Oudayas',
        price: 160,
        rating: 4.4,
        reviewCount: 78,
        image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d0d853?ixlib=rb-4.0.3&auto=format&fit=crop&w=1171&q=80',
        amenities: ['Wifi', 'Restaurant', 'Terrasse', 'Vue fleuve', 'Parking'],
        description: 'Riad élégant dans la capitale, près de la Kasbah des Oudayas. Vue magnifique sur le fleuve Bouregreg et architecture raffinée.',
        rooms: [
            {
                id: '7a',
                name: 'Chambre Capitale',
                price: 160,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Vue fleuve', 'Wifi'],
                available: true,
            },
        ],
    },
    {
        id: '8',
        name: 'Riad Agadir Plage',
        city: 'Agadir',
        region: 'Front de mer',
        price: 190,
        rating: 4.5,
        reviewCount: 134,
        image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?ixlib=rb-4.0.3&auto=format&fit=crop&w=1112&q=80',
        amenities: ['Wifi', 'Piscine', 'Accès plage', 'Restaurant', 'Spa', 'Sports nautiques'],
        description: 'Riad moderne face à l\'océan Atlantique. Architecture contemporaine avec accès direct à la plage. Idéal pour des vacances balnéaires.',
        rooms: [
            {
                id: '8a',
                name: 'Chambre Vue Mer',
                price: 190,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Vue mer', 'Balcon', 'Minibar'],
                available: true,
            },
            {
                id: '8b',
                name: 'Suite Plage',
                price: 290,
                capacity: 4,
                amenities: ['Climatisation', 'TV', 'Vue mer', 'Terrasse', 'Jacuzzi', 'Kitchenette'],
                available: true,
            },
        ],
    },
    {
        id: '9',
        name: 'Riad Meknès Impérial',
        city: 'Meknès',
        region: 'Ville Impériale',
        price: 140,
        rating: 4.6,
        reviewCount: 85,
        image: 'https://images.unsplash.com/photo-1588992568376-3e90fbc70e9d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
        amenities: ['Wifi', 'Restaurant', 'Jardin', 'Terrasse', 'Parking'],
        description: 'Riad historique dans la ville impériale de Meknès. Architecture alaouite préservée avec jardins à la française et patios traditionnels.',
        rooms: [
            {
                id: '9a',
                name: 'Chambre Impériale',
                price: 140,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Décoration impériale', 'Wifi'],
                available: true,
            },
            {
                id: '9b',
                name: 'Suite Sultane',
                price: 220,
                capacity: 3,
                amenities: ['Climatisation', 'TV', 'Décoration impériale', 'Salon', 'Wifi'],
                available: true,
            },
        ],
    },
    {
        id: '10',
        name: 'Riad Tanger Détroit',
        city: 'Tanger',
        region: 'Kasbah',
        price: 170,
        rating: 4.7,
        reviewCount: 98,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80',
        amenities: ['Wifi', 'Terrasse panoramique', 'Restaurant', 'Vue détroit', 'Spa'],
        description: 'Riad exceptionnel avec vue sur le détroit de Gibraltar. Position unique entre Méditerranée et Atlantique, dans la kasbah historique de Tanger.',
        rooms: [
            {
                id: '10a',
                name: 'Chambre Détroit',
                price: 170,
                capacity: 2,
                amenities: ['Climatisation', 'TV', 'Vue détroit', 'Wifi'],
                available: true,
            },
            {
                id: '10b',
                name: 'Suite Panoramique',
                price: 280,
                capacity: 4,
                amenities: ['Climatisation', 'TV', 'Vue détroit', 'Terrasse privée', 'Jacuzzi'],
                available: true,
            },
        ],
    },
];

// Villes marocaines populaires pour les riads
export const moroccanCities = [
    'Marrakech',
    'Casablanca',
    'Fès',
    'Rabat',
    'Essaouira',
    'Chefchaouen',
    'Agadir',
    'Ouarzazate',
    'Meknès',
    'Tanger',
    'Tétouan',
    'Salé',
    'Oujda',
    'Kenitra',
    'Beni Mellal',
    'El Jadida',
    'Nador',
    'Khouribga',
    'Settat',
    'Larache',
];

// Équipements populaires dans les riads
export const popularAmenities = [
    'Wifi',
    'Piscine',
    'Spa',
    'Restaurant',
    'Climatisation',
    'Parking',
    'Terrasse',
    'Jardin',
    'Hammam',
    'Vue mer',
    'Vue montagne',
    'Vue médina',
    'Petit déjeuner inclus',
    'Service de ménage',
    'Réception 24h/24',
    'Excursions',
    'Blanchisserie',
    'Accès handicapés',
    'Animaux acceptés',
    'Business Center',
    'Salle de sport',
    'Sports nautiques',
    'Location de voitures',
];

// Équipements des chambres
export const roomAmenities = [
    'Climatisation',
    'TV',
    'Minibar',
    'Coffre-fort',
    'Balcon',
    'Terrasse privée',
    'Vue mer',
    'Vue montagne',
    'Vue jardin',
    'Baignoire',
    'Douche',
    'Jacuzzi',
    'Sèche-cheveux',
    'Peignoirs',
    'Téléphone',
    'Bureau',
    'Salon',
    'Kitchenette',
    'Décoration traditionnelle',
    'Décoration berbère',
    'Décoration impériale',
];

// Régions du Maroc
export const moroccanRegions = [
    'Médina',
    'Centre-ville',
    'Ville nouvelle',
    'Kasbah',
    'Kasbah des Oudayas',
    'Médina bleue',
    'Front de mer',
    'Ville Impériale',
    'Quartier historique',
    'Zone touristique',
    'Palmeraie',
    'Hivernage',
    'Guéliz',
    'Agdal',
    'Majorelle',
];

// Fonction utilitaire pour filtrer les riads
export const filterRiads = (
    riads: Riad[],
    filters: {
        city?: string;
        minPrice?: number;
        maxPrice?: number;
        amenities?: string[];
        minRating?: number;
    }
) => {
    return riads.filter(riad => {
        if (filters.city && !riad.city.toLowerCase().includes(filters.city.toLowerCase())) {
            return false;
        }

        if (filters.minPrice && riad.price < filters.minPrice) {
            return false;
        }

        if (filters.maxPrice && riad.price > filters.maxPrice) {
            return false;
        }

        if (filters.amenities && filters.amenities.length > 0) {
            const hasAmenities = filters.amenities.some(amenity =>
                riad.amenities.includes(amenity)
            );
            if (!hasAmenities) return false;
        }

        if (filters.minRating && riad.rating < filters.minRating) {
            return false;
        }

        return true;
    });
};

// Fonction pour obtenir les riads par prix
export const getRiadsByPriceRange = (minPrice: number, maxPrice: number) => {
    return mockRiads.filter(riad => riad.price >= minPrice && riad.price <= maxPrice);
};

// Fonction pour obtenir les riads les mieux notés
export const getTopRatedRiads = (limit: number = 5) => {
    return [...mockRiads]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, limit);
};

// Fonction pour obtenir les riads par ville
export const getRiadsByCity = (city: string) => {
    return mockRiads.filter(riad =>
        riad.city.toLowerCase() === city.toLowerCase()
    );
};

// Fonction pour recherche textuelle
export const searchRiads = (query: string) => {
    const lowercaseQuery = query.toLowerCase();
    return mockRiads.filter(riad =>
        riad.name.toLowerCase().includes(lowercaseQuery) ||
        riad.city.toLowerCase().includes(lowercaseQuery) ||
        riad.region.toLowerCase().includes(lowercaseQuery) ||
        riad.description.toLowerCase().includes(lowercaseQuery) ||
        riad.amenities.some(amenity => amenity.toLowerCase().includes(lowercaseQuery))
    );
};