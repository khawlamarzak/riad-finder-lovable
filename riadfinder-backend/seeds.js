// seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models (make sure to use the same schemas as in server.js)
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'owner', 'admin'], default: 'user' },
    createdAt: { type: Date, default: Date.now }
});

const riadSchema = new mongoose.Schema({
    name: { type: String, required: true },
    city: { type: String, required: true },
    region: String,
    description: String,
    price: { type: Number, required: true },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    image: String,
    images: [String],
    amenities: [String],
    rooms: [{
        id: String,
        name: String,
        price: Number,
        capacity: Number,
        amenities: [String],
        available: { type: Boolean, default: true }
    }],
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    address: String,
    phone: String,
    email: String,
    coordinates: {
        latitude: Number,
        longitude: Number
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Riad = mongoose.model('Riad', riadSchema);

// Connect to MongoDB
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/riadfinder';
        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB connecté pour le seeding');
    } catch (error) {
        console.error('❌ Erreur de connexion MongoDB:', error.message);
        process.exit(1);
    }
};

// Seed data
const seedUsers = async () => {
    try {
        // Clear existing users
        await User.deleteMany({});
        console.log('🗑️  Anciennes données utilisateurs supprimées');

        const users = [
            {
                name: 'Admin RiadFinder',
                email: 'admin@riadfinder.com',
                password: await bcrypt.hash('admin123', 10),
                role: 'admin'
            },
            {
                name: 'Ahmed Bennani',
                email: 'ahmed@example.com',
                password: await bcrypt.hash('password123', 10),
                role: 'owner'
            },
            {
                name: 'Fatima El Mansouri',
                email: 'fatima@example.com',
                password: await bcrypt.hash('password123', 10),
                role: 'owner'
            },
            {
                name: 'Youssef Alami',
                email: 'youssef@example.com',
                password: await bcrypt.hash('password123', 10),
                role: 'owner'
            },
            {
                name: 'Client Test',
                email: 'client@example.com',
                password: await bcrypt.hash('password123', 10),
                role: 'user'
            }
        ];

        const createdUsers = await User.insertMany(users);
        console.log(`✅ ${createdUsers.length} utilisateurs créés`);
        return createdUsers;
    } catch (error) {
        console.error('❌ Erreur lors de la création des utilisateurs:', error);
        throw error;
    }
};

const seedRiads = async (users) => {
    try {
        // Clear existing riads
        await Riad.deleteMany({});
        console.log('🗑️  Anciennes données riads supprimées');

        // Find owners
        const owners = users.filter(user => user.role === 'owner');

        const riads = [
            {
                name: 'Riad Yasmine Palace',
                city: 'Marrakech',
                region: 'Médina',
                description: 'Magnifique riad traditionnel au cœur de la Médina de Marrakech. Cet établissement de luxe offre une expérience authentique marocaine avec un service exceptionnel.',
                price: 150,
                rating: 4.8,
                reviewCount: 124,
                image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791',
                images: [
                    'https://images.unsplash.com/photo-1564501049412-61c2a3083791',
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96',
                    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9'
                ],
                amenities: ['Wifi', 'Piscine', 'Spa', 'Restaurant', 'Climatisation', 'Hammam', 'Parking'],
                rooms: [
                    {
                        id: 'yasmine_room1',
                        name: 'Suite Royale',
                        price: 200,
                        capacity: 2,
                        amenities: ['Vue sur patio', 'Baignoire', 'Balcon', 'Climatisation'],
                        available: true
                    },
                    {
                        id: 'yasmine_room2',
                        name: 'Chambre Standard',
                        price: 150,
                        capacity: 2,
                        amenities: ['Climatisation', 'TV', 'Minibar'],
                        available: true
                    },
                    {
                        id: 'yasmine_room3',
                        name: 'Suite Familiale',
                        price: 280,
                        capacity: 4,
                        amenities: ['Vue sur patio', 'Salon séparé', 'Kitchenette'],
                        available: true
                    }
                ],
                address: 'Derb Sidi Bouloukat, Médina, Marrakech',
                phone: '+212 524 123456',
                email: 'contact@riadyasmine.com',
                coordinates: {
                    latitude: 31.6295,
                    longitude: -7.9811
                },
                ownerId: owners[0]._id,
                isActive: true
            },
            {
                name: 'Riad Océan Bleu',
                city: 'Essaouira',
                region: 'Médina',
                description: 'Vue exceptionnelle sur l\'océan Atlantique. Ce riad unique combine le charme traditionnel avec le confort moderne, offrant une escapade parfaite face à la mer.',
                price: 200,
                rating: 4.9,
                reviewCount: 89,
                image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9',
                images: [
                    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9',
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96',
                    'https://images.unsplash.com/photo-1564501049412-61c2a3083791'
                ],
                amenities: ['Vue mer', 'Wifi', 'Restaurant', 'Terrasse', 'Climatisation', 'Bar'],
                rooms: [
                    {
                        id: 'ocean_room1',
                        name: 'Suite Vue Mer',
                        price: 250,
                        capacity: 2,
                        amenities: ['Vue océan', 'Balcon', 'Jacuzzi', 'Climatisation'],
                        available: true
                    },
                    {
                        id: 'ocean_room2',
                        name: 'Chambre Standard',
                        price: 180,
                        capacity: 2,
                        amenities: ['Vue partielle mer', 'Climatisation'],
                        available: true
                    }
                ],
                address: 'Avenue Mohammed V, Médina, Essaouira',
                phone: '+212 524 789012',
                email: 'info@riadocean.com',
                coordinates: {
                    latitude: 31.5085,
                    longitude: -9.7595
                },
                ownerId: owners[1]._id,
                isActive: true
            },
            {
                name: 'Riad Atlas Authentique',
                city: 'Fès',
                region: 'Médina',
                description: 'Riad authentique dans la plus ancienne médina du monde. Découvrez l\'artisanat traditionnel et l\'hospitalité marocaine dans ce cadre historique exceptionnel.',
                price: 120,
                rating: 4.6,
                reviewCount: 156,
                image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d0d853',
                images: [
                    'https://images.unsplash.com/photo-1539650116574-75c0c6d0d853',
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96'
                ],
                amenities: ['Hammam', 'Wifi', 'Jardins', 'Cours de cuisine', 'Climatisation', 'Bibliothèque'],
                rooms: [
                    {
                        id: 'atlas_room1',
                        name: 'Chambre Traditionnelle',
                        price: 120,
                        capacity: 2,
                        amenities: ['Décoration traditionnelle', 'Climatisation'],
                        available: true
                    },
                    {
                        id: 'atlas_room2',
                        name: 'Suite Atlas',
                        price: 160,
                        capacity: 2,
                        amenities: ['Vue sur médina', 'Salon', 'Climatisation'],
                        available: true
                    }
                ],
                address: 'Talaa Kebira, Médina, Fès',
                phone: '+212 535 345678',
                email: 'reservation@riadatlas.com',
                coordinates: {
                    latitude: 34.0333,
                    longitude: -5.0000
                },
                ownerId: owners[2]._id,
                isActive: true
            },
            {
                name: 'Riad Dar Casablanca',
                city: 'Casablanca',
                region: 'Centre-ville',
                description: 'Riad moderne au cœur de Casablanca, alliant confort contemporain et touches traditionnelles marocaines.',
                price: 180,
                rating: 4.4,
                reviewCount: 67,
                image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96',
                images: [
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96',
                    'https://images.unsplash.com/photo-1564501049412-61c2a3083791'
                ],
                amenities: ['Wifi', 'Climatisation', 'Restaurant', 'Business Center', 'Parking'],
                rooms: [
                    {
                        id: 'casa_room1',
                        name: 'Chambre Business',
                        price: 180,
                        capacity: 2,
                        amenities: ['Bureau', 'Wifi haut débit', 'Climatisation'],
                        available: true
                    },
                    {
                        id: 'casa_room2',
                        name: 'Suite Executive',
                        price: 220,
                        capacity: 2,
                        amenities: ['Salon séparé', 'Vue sur ville', 'Minibar'],
                        available: true
                    }
                ],
                address: 'Boulevard Mohammed V, Casablanca',
                phone: '+212 522 567890',
                email: 'contact@riaddarcasa.com',
                coordinates: {
                    latitude: 33.5731,
                    longitude: -7.5898
                },
                ownerId: owners[0]._id,
                isActive: true
            },
            {
                name: 'Riad Chefchaouen Bleu',
                city: 'Chefchaouen',
                region: 'Médina',
                description: 'Riad pittoresque dans la ville bleue, offrant une vue imprenable sur les montagnes du Rif.',
                price: 90,
                rating: 4.7,
                reviewCount: 98,
                image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d0d853',
                images: [
                    'https://images.unsplash.com/photo-1539650116574-75c0c6d0d853',
                    'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9'
                ],
                amenities: ['Wifi', 'Terrasse panoramique', 'Climatisation', 'Randonnée guidée'],
                rooms: [
                    {
                        id: 'chef_room1',
                        name: 'Chambre Bleue',
                        price: 90,
                        capacity: 2,
                        amenities: ['Vue sur montagnes', 'Décoration locale'],
                        available: true
                    },
                    {
                        id: 'chef_room2',
                        name: 'Suite Panoramique',
                        price: 130,
                        capacity: 3,
                        amenities: ['Vue panoramique', 'Terrasse privée'],
                        available: true
                    }
                ],
                address: 'Rue Targui, Médina, Chefchaouen',
                phone: '+212 539 123789',
                email: 'info@riadchef.com',
                coordinates: {
                    latitude: 35.1689,
                    longitude: -5.2636
                },
                ownerId: owners[1]._id,
                isActive: true
            },
            {
                name: 'Riad Agadir Moderne',
                city: 'Agadir',
                region: 'Secteur Touristique',
                description: 'Riad contemporain proche de la plage, parfait pour des vacances détente au bord de l\'océan.',
                price: 140,
                rating: 4.3,
                reviewCount: 45,
                image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96',
                images: [
                    'https://images.unsplash.com/photo-1578662996442-48f60103fc96',
                    'https://images.unsplash.com/photo-1564501049412-61c2a3083791'
                ],
                amenities: ['Piscine', 'Proche plage', 'Wifi', 'Climatisation', 'Navette gratuite'],
                rooms: [
                    {
                        id: 'agadir_room1',
                        name: 'Chambre Vue Jardin',
                        price: 140,
                        capacity: 2,
                        amenities: ['Vue sur jardin', 'Balcon'],
                        available: true
                    },
                    {
                        id: 'agadir_room2',
                        name: 'Suite Familiale',
                        price: 200,
                        capacity: 4,
                        amenities: ['Deux chambres', 'Kitchenette'],
                        available: true
                    }
                ],
                address: 'Avenue Hassan II, Agadir',
                phone: '+212 528 456123',
                email: 'reservation@riadagadir.com',
                coordinates: {
                    latitude: 30.4278,
                    longitude: -9.5981
                },
                ownerId: owners[2]._id,
                isActive: true
            }
        ];

        const createdRiads = await Riad.insertMany(riads);
        console.log(`✅ ${createdRiads.length} riads créés`);
        return createdRiads;
    } catch (error) {
        console.error('❌ Erreur lors de la création des riads:', error);
        throw error;
    }
};

// Main seeding function
const seedDatabase = async () => {
    try {
        console.log('🌱 Démarrage du seeding de la base de données...');

        await connectDB();

        const users = await seedUsers();
        const riads = await seedRiads(users);

        console.log('✅ Seeding terminé avec succès !');
        console.log(`📊 Résumé:`);
        console.log(`   - ${users.length} utilisateurs créés`);
        console.log(`   - ${riads.length} riads créés`);
        console.log('');
        console.log('🔐 Comptes de test créés:');
        console.log('   Admin: admin@riadfinder.com / admin123');
        console.log('   Propriétaire 1: ahmed@example.com / password123');
        console.log('   Propriétaire 2: fatima@example.com / password123');
        console.log('   Propriétaire 3: youssef@example.com / password123');
        console.log('   Client: client@example.com / password123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors du seeding:', error);
        process.exit(1);
    }
};

// Run the seeder
if (require.main === module) {
    seedDatabase();
}

module.exports = { seedDatabase };