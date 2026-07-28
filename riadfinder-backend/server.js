// server.js - Backend RiadFinder complet
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/riadfinder';
        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB connecté avec succès');
    } catch (error) {
        console.error('❌ Erreur de connexion MongoDB:', error.message);
        process.exit(1);
    }
};

// Schémas MongoDB
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'owner', 'admin'], default: 'user' },
    phone: String,
    avatar: String,
    isHost: { type: Boolean, default: false },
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

const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    riadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Riad', required: true },
    roomId: String,
    riadName: String,
    roomName: String,
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    guests: { type: Number, required: true },
    price: Number,
    totalPrice: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'refunded'],
        default: 'pending'
    },
    specialRequests: String,
    createdAt: { type: Date, default: Date.now }
});

// Nouveau schéma pour les favoris
const favoriteSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    riadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Riad', required: true },
    addedAt: { type: Date, default: Date.now }
});

// Nouveau schéma pour les conversations
const conversationSchema = new mongoose.Schema({
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hostName: String,
    guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    guestName: String,
    riadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Riad' },
    riadName: String,
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    lastMessage: {
        id: String,
        senderId: mongoose.Schema.Types.ObjectId,
        senderName: String,
        senderType: { type: String, enum: ['host', 'guest'] },
        content: String,
        timestamp: Date,
        read: { type: Boolean, default: false },
        type: { type: String, enum: ['text', 'image', 'file'], default: 'text' }
    },
    unreadCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Nouveau schéma pour les messages
const messageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: String,
    senderType: { type: String, enum: ['host', 'guest'], required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipientName: String,
    content: { type: String, required: true },
    type: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
    read: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

// Modèles
const User = mongoose.model('User', userSchema);
const Riad = mongoose.model('Riad', riadSchema);
const Booking = mongoose.model('Booking', bookingSchema);
const Favorite = mongoose.model('Favorite', favoriteSchema);
const Conversation = mongoose.model('Conversation', conversationSchema);
const Message = mongoose.model('Message', messageSchema);

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Token d\'accès requis'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: 'Token invalide'
            });
        }
        req.user = user;
        next();
    });
};

// Routes API

// Route de test
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Backend RiadFinder fonctionne !',
        status: 'success',
        timestamp: new Date().toISOString(),
        dbStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// ================== AUTHENTIFICATION ==================

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email et mot de passe requis'
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email ou mot de passe incorrect'
            });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Email ou mot de passe incorrect'
            });
        }

        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isHost: user.isHost,
                phone: user.phone,
                avatar: user.avatar
            },
            token,
            message: 'Connexion réussie'
        });
    } catch (error) {
        console.error('Erreur login:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role = 'user' } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Tous les champs sont requis'
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Un utilisateur avec cet email existe déjà'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role
        });

        await user.save();

        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isHost: user.isHost
            },
            token,
            message: 'Inscription réussie'
        });
    } catch (error) {
        console.error('Erreur registration:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur interne du serveur'
        });
    }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Déconnexion réussie'
    });
});

// ================== RIADS ==================

app.get('/api/riads', async (req, res) => {
    try {
        const { city, minPrice, maxPrice, page = 1, limit = 10, amenities } = req.query;

        let filter = { isActive: true };

        if (city) {
            filter.city = { $regex: city, $options: 'i' };
        }

        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = parseInt(minPrice);
            if (maxPrice) filter.price.$lte = parseInt(maxPrice);
        }

        if (amenities) {
            const amenitiesArray = Array.isArray(amenities) ? amenities : [amenities];
            filter.amenities = { $in: amenitiesArray };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const riads = await Riad.find(filter)
            .populate('ownerId', 'name email')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await Riad.countDocuments(filter);

        res.json({
            success: true,
            data: riads,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit))
        });
    } catch (error) {
        console.error('Erreur récupération riads:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des riads'
        });
    }
});

app.get('/api/riads/:id', async (req, res) => {
    try {
        const riad = await Riad.findById(req.params.id)
            .populate('ownerId', 'name email phone');

        if (!riad) {
            return res.status(404).json({
                success: false,
                message: 'Riad non trouvé'
            });
        }

        res.json({ success: true, data: riad });
    } catch (error) {
        console.error('Erreur récupération riad:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du riad'
        });
    }
});

app.post('/api/riads', authenticateToken, async (req, res) => {
    try {
        const {
            name, city, region, description, price, image, images,
            amenities, rooms, address, phone, email, coordinates
        } = req.body;

        if (!name || !city || !price) {
            return res.status(400).json({
                success: false,
                message: 'Les champs nom, ville et prix sont requis'
            });
        }

        const roomsWithIds = rooms?.map(room => ({
            ...room,
            id: room.id || `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        })) || [];

        const riad = new Riad({
            name, city, region, description, price, image,
            images: images || [],
            amenities: amenities || [],
            rooms: roomsWithIds,
            address, phone, email, coordinates,
            ownerId: req.user.userId
        });

        await riad.save();
        await riad.populate('ownerId', 'name email');

        res.status(201).json({
            success: true,
            data: riad,
            message: 'Riad ajouté avec succès'
        });
    } catch (error) {
        console.error('Erreur ajout riad:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'ajout du riad'
        });
    }
});

app.put('/api/riads/:id', authenticateToken, async (req, res) => {
    try {
        const riad = await Riad.findById(req.params.id);

        if (!riad) {
            return res.status(404).json({
                success: false,
                message: 'Riad non trouvé'
            });
        }

        if (riad.ownerId.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        const updatedRiad = await Riad.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('ownerId', 'name email');

        res.json({
            success: true,
            data: updatedRiad,
            message: 'Riad mis à jour avec succès'
        });
    } catch (error) {
        console.error('Erreur mise à jour riad:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du riad'
        });
    }
});

app.delete('/api/riads/:id', authenticateToken, async (req, res) => {
    try {
        const riad = await Riad.findById(req.params.id);

        if (!riad) {
            return res.status(404).json({
                success: false,
                message: 'Riad non trouvé'
            });
        }

        if (riad.ownerId.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        await Riad.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Riad supprimé avec succès'
        });
    } catch (error) {
        console.error('Erreur suppression riad:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression du riad'
        });
    }
});

// ================== RÉSERVATIONS ==================

app.post('/api/bookings', authenticateToken, async (req, res) => {
    try {
        const { riadId, roomId, checkInDate, checkOutDate, guests, specialRequests } = req.body;

        if (!riadId || !roomId || !checkInDate || !checkOutDate || !guests) {
            return res.status(400).json({
                success: false,
                message: 'Tous les champs sont requis'
            });
        }

        const riad = await Riad.findById(riadId);
        if (!riad) {
            return res.status(404).json({
                success: false,
                message: 'Riad non trouvé'
            });
        }

        const room = riad.rooms.find(r => r.id === roomId);
        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Chambre non trouvée'
            });
        }

        if (!room.available) {
            return res.status(400).json({
                success: false,
                message: 'Cette chambre n\'est pas disponible'
            });
        }

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = room.price * nights;

        const booking = new Booking({
            userId: req.user.userId,
            riadId, roomId,
            riadName: riad.name,
            roomName: room.name,
            checkInDate, checkOutDate, guests,
            price: room.price,
            totalPrice,
            specialRequests
        });

        await booking.save();
        await booking.populate('userId', 'name email');
        await booking.populate('riadId', 'name city');

        res.status(201).json({
            success: true,
            data: booking,
            message: 'Réservation créée avec succès'
        });
    } catch (error) {
        console.error('Erreur création réservation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de la réservation'
        });
    }
});

app.get('/api/bookings', authenticateToken, async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.userId })
            .populate('riadId', 'name city image')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: bookings });
    } catch (error) {
        console.error('Erreur récupération réservations:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des réservations'
        });
    }
});

app.put('/api/bookings/:id/status', authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Réservation non trouvée'
            });
        }

        // Vérifier que l'utilisateur peut modifier cette réservation
        if (booking.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        booking.status = status;
        await booking.save();

        res.json({
            success: true,
            data: booking,
            message: 'Statut mis à jour avec succès'
        });
    } catch (error) {
        console.error('Erreur mise à jour statut:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du statut'
        });
    }
});

// ================== FAVORIS ==================

app.get('/api/favorites/:userId', authenticateToken, async (req, res) => {
    try {
        const { userId } = req.params;

        if (userId !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        const favorites = await Favorite.find({ userId })
            .populate({
                path: 'riadId',
                select: 'name location price rating images description amenities isAvailable',
                populate: {
                    path: 'ownerId',
                    select: 'name'
                }
            })
            .sort({ addedAt: -1 });

        const favoritesData = favorites.map(fav => ({
            id: fav.riadId._id,
            name: fav.riadId.name,
            location: fav.riadId.city,
            price: fav.riadId.price,
            rating: fav.riadId.rating,
            images: fav.riadId.images,
            description: fav.riadId.description,
            amenities: fav.riadId.amenities,
            isAvailable: fav.riadId.isActive,
            addedToFavoritesAt: fav.addedAt
        }));

        res.json({ success: true, data: favoritesData });
    } catch (error) {
        console.error('Erreur récupération favoris:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des favoris'
        });
    }
});

app.post('/api/favorites', authenticateToken, async (req, res) => {
    try {
        const { riadId } = req.body;

        if (!riadId) {
            return res.status(400).json({
                success: false,
                message: 'ID du riad requis'
            });
        }

        const existingFavorite = await Favorite.findOne({
            userId: req.user.userId,
            riadId
        });

        if (existingFavorite) {
            return res.status(400).json({
                success: false,
                message: 'Ce riad est déjà dans vos favoris'
            });
        }

        const favorite = new Favorite({
            userId: req.user.userId,
            riadId
        });

        await favorite.save();

        res.status(201).json({
            success: true,
            data: favorite,
            message: 'Ajouté aux favoris avec succès'
        });
    } catch (error) {
        console.error('Erreur ajout favori:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'ajout aux favoris'
        });
    }
});

app.delete('/api/favorites/:riadId', authenticateToken, async (req, res) => {
    try {
        const { riadId } = req.params;

        const favorite = await Favorite.findOneAndDelete({
            userId: req.user.userId,
            riadId
        });

        if (!favorite) {
            return res.status(404).json({
                success: false,
                message: 'Favori non trouvé'
            });
        }

        res.json({
            success: true,
            message: 'Retiré des favoris avec succès'
        });
    } catch (error) {
        console.error('Erreur suppression favori:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression des favoris'
        });
    }
});

// ================== MESSAGES ==================

app.get('/api/conversations/:userId', authenticateToken, async (req, res) => {
    try {
        const { userId } = req.params;

        if (userId !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        const conversations = await Conversation.find({
            $or: [{ hostId: userId }, { guestId: userId }]
        }).sort({ updatedAt: -1 });

        res.json({ success: true, data: conversations });
    } catch (error) {
        console.error('Erreur récupération conversations:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des conversations'
        });
    }
});

app.get('/api/conversations/:conversationId/messages', authenticateToken, async (req, res) => {
    try {
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation non trouvée'
            });
        }

        if (conversation.hostId.toString() !== req.user.userId &&
            conversation.guestId.toString() !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        const messages = await Message.find({ conversationId })
            .sort({ timestamp: 1 });

        res.json({ success: true, data: messages });
    } catch (error) {
        console.error('Erreur récupération messages:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des messages'
        });
    }
});

app.post('/api/messages', authenticateToken, async (req, res) => {
    try {
        const { conversationId, content, type = 'text', recipientId } = req.body;

        if (!conversationId || !content || !recipientId) {
            return res.status(400).json({
                success: false,
                message: 'Tous les champs sont requis'
            });
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation non trouvée'
            });
        }

        const sender = await User.findById(req.user.userId);
        const recipient = await User.findById(recipientId);

        const message = new Message({
            conversationId,
            senderId: req.user.userId,
            senderName: sender.name,
            senderType: conversation.hostId.toString() === req.user.userId ? 'host' : 'guest',
            recipientId,
            recipientName: recipient.name,
            content,
            type
        });

        await message.save();

        // Mettre à jour la conversation
        conversation.lastMessage = {
            id: message._id,
            senderId: req.user.userId,
            senderName: sender.name,
            senderType: message.senderType,
            content,
            timestamp: message.timestamp,
            read: false,
            type
        };
        conversation.unreadCount += 1;
        conversation.updatedAt = new Date();
        await conversation.save();

        res.status(201).json({
            success: true,
            data: message,
            message: 'Message envoyé avec succès'
        });
    } catch (error) {
        console.error('Erreur envoi message:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'envoi du message'
        });
    }
});

app.patch('/api/conversations/:conversationId/read', authenticateToken, async (req, res) => {
    try {
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation non trouvée'
            });
        }

        conversation.unreadCount = 0;
        if (conversation.lastMessage) {
            conversation.lastMessage.read = true;
        }
        await conversation.save();

        res.json({
            success: true,
            message: 'Conversation marquée comme lue'
        });
    } catch (error) {
        console.error('Erreur marquage lu:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du marquage comme lu'
        });
    }
});

app.delete('/api/conversations/:conversationId', authenticateToken, async (req, res) => {
    try {
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation non trouvée'
            });
        }

        if (conversation.hostId.toString() !== req.user.userId &&
            conversation.guestId.toString() !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        await Message.deleteMany({ conversationId });
        await Conversation.findByIdAndDelete(conversationId);

        res.json({
            success: true,
            message: 'Conversation supprimée avec succès'
        });
    } catch (error) {
        console.error('Erreur suppression conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression de la conversation'
        });
    }
});

// ================== MODE HÔTE ==================

app.get('/api/host/dashboard', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Récupérer les riads de l'hôte
        const riads = await Riad.find({ ownerId: userId });
        const riadIds = riads.map(riad => riad._id);

        // Récupérer les réservations pour les riads de l'hôte
        const bookings = await Booking.find({ riadId: { $in: riadIds } })
            .populate('userId', 'name email')
            .populate('riadId', 'name');

        // Calculer les statistiques
        const totalRiads = riads.length;
        const totalBookings = bookings.length;
        const activeBookings = bookings.filter(b => ['pending', 'confirmed'].includes(b.status)).length;
        const completedBookings = bookings.filter(b => b.status === 'completed').length;
        const totalEarnings = bookings
            .filter(b => b.status === 'completed')
            .reduce((sum, b) => sum + b.totalPrice, 0);

        // Calcul de la note moyenne (simulation - à adapter selon votre système d'avis)
        const averageRating = riads.length > 0
            ? riads.reduce((sum, r) => sum + r.rating, 0) / riads.length
            : 0;

        const dashboardData = {
            totalRiads,
            totalBookings,
            activeBookings,
            completedBookings,
            totalEarnings,
            averageRating: parseFloat(averageRating.toFixed(1)),
            totalReviews: riads.reduce((sum, r) => sum + r.reviewCount, 0),
            recentBookings: bookings.slice(0, 5),
            monthlyEarnings: {
                // Simulation - à adapter selon vos besoins
                current: totalEarnings * 0.3,
                previous: totalEarnings * 0.2
            }
        };

        res.json({
            success: true,
            data: dashboardData
        });
    } catch (error) {
        console.error('Erreur dashboard hôte:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du chargement du dashboard'
        });
    }
});

app.get('/api/host/riads', authenticateToken, async (req, res) => {
    try {
        const riads = await Riad.find({ ownerId: req.user.userId })
            .sort({ createdAt: -1 });

        res.json({ success: true, data: riads });
    } catch (error) {
        console.error('Erreur riads hôte:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des riads'
        });
    }
});

app.get('/api/host/bookings', authenticateToken, async (req, res) => {
    try {
        // Récupérer les riads de l'hôte
        const riads = await Riad.find({ ownerId: req.user.userId });
        const riadIds = riads.map(riad => riad._id);

        // Récupérer les réservations
        const bookings = await Booking.find({ riadId: { $in: riadIds } })
            .populate('userId', 'name email phone')
            .populate('riadId', 'name city')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: bookings });
    } catch (error) {
        console.error('Erreur réservations hôte:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des réservations'
        });
    }
});

// ================== VILLES ET UTILITAIRES ==================

app.get('/api/cities', async (req, res) => {
    try {
        const cities = await Riad.distinct('city', { isActive: true });
        res.json({ success: true, data: cities });
    } catch (error) {
        console.error('Erreur récupération villes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des villes'
        });
    }
});

app.get('/api/sync', authenticateToken, async (req, res) => {
    try {
        // Récupérer toutes les données de l'utilisateur
        const userData = await User.findById(req.user.userId).select('-password');
        const userBookings = await Booking.find({ userId: req.user.userId })
            .populate('riadId', 'name city');
        const userFavorites = await Favorite.find({ userId: req.user.userId })
            .populate('riadId', 'name city price');

        res.json({
            success: true,
            data: {
                user: userData,
                bookings: userBookings,
                favorites: userFavorites,
                syncTimestamp: new Date().toISOString()
            },
            message: 'Synchronisation réussie'
        });
    } catch (error) {
        console.error('Erreur synchronisation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la synchronisation'
        });
    }
});

// ================== PROFIL UTILISATEUR ==================

app.get('/api/users/:userId/stats', authenticateToken, async (req, res) => {
    try {
        const { userId } = req.params;

        if (userId !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Accès non autorisé'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Utilisateur non trouvé'
            });
        }

        // Statistiques utilisateur
        const bookings = await Booking.find({ userId });
        const favorites = await Favorite.find({ userId });

        const stats = {
            totalBookings: bookings.length,
            activeBookings: bookings.filter(b => ['pending', 'confirmed'].includes(b.status)).length,
            completedBookings: bookings.filter(b => b.status === 'completed').length,
            cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
            totalFavorites: favorites.length,
            totalSpent: bookings
                .filter(b => b.status === 'completed')
                .reduce((sum, b) => sum + b.totalPrice, 0),
            riadsVisited: new Set(bookings.map(b => b.riadId.toString())).size,
            memberSince: user.createdAt
        };

        res.json({ success: true, data: stats });
    } catch (error) {
        console.error('Erreur statistiques utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des statistiques'
        });
    }
});

app.put('/api/users/profile', authenticateToken, async (req, res) => {
    try {
        const { name, phone, avatar } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (avatar) updateData.avatar = avatar;

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            updateData,
            { new: true, select: '-password' }
        );

        res.json({
            success: true,
            data: user,
            message: 'Profil mis à jour avec succès'
        });
    } catch (error) {
        console.error('Erreur mise à jour profil:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour du profil'
        });
    }
});

// ================== DONNÉES DE TEST ==================

// Route pour créer des données de test (à supprimer en production)
app.post('/api/seed', async (req, res) => {
    try {
        // Vérifier si des données existent déjà
        const existingRiads = await Riad.countDocuments();
        if (existingRiads > 0) {
            return res.json({
                success: true,
                message: 'Les données de test existent déjà'
            });
        }

        // Créer des riads de test
        const testRiads = [
            {
                name: "Riad Yasmine Palace",
                city: "Marrakech",
                region: "Marrakech-Safi",
                description: "Un magnifique riad traditionnel au cœur de la médina",
                price: 150,
                rating: 4.5,
                reviewCount: 23,
                image: "https://example.com/riad1.jpg",
                images: [
                    "https://example.com/riad1-1.jpg",
                    "https://example.com/riad1-2.jpg"
                ],
                amenities: ["WiFi", "Piscine", "Petit-déjeuner", "Parking"],
                rooms: [
                    {
                        id: "room_yasmine_1",
                        name: "Chambre Deluxe",
                        price: 150,
                        capacity: 2,
                        amenities: ["Climatisation", "Vue sur jardin"],
                        available: true
                    }
                ],
                address: "Médina, Marrakech",
                coordinates: { latitude: 31.6295, longitude: -7.9811 },
                isActive: true
            },
            {
                name: "Riad Océan Bleu",
                city: "Essaouira",
                region: "Marrakech-Safi",
                description: "Un riad avec vue sur l'océan Atlantique",
                price: 120,
                rating: 4.2,
                reviewCount: 18,
                image: "https://example.com/riad2.jpg",
                images: [
                    "https://example.com/riad2-1.jpg",
                    "https://example.com/riad2-2.jpg"
                ],
                amenities: ["WiFi", "Terrasse", "Vue mer", "Restaurant"],
                rooms: [
                    {
                        id: "room_ocean_1",
                        name: "Chambre Vue Mer",
                        price: 120,
                        capacity: 2,
                        amenities: ["Vue océan", "Balcon"],
                        available: true
                    }
                ],
                address: "Médina, Essaouira",
                coordinates: { latitude: 31.5085, longitude: -9.7595 },
                isActive: true
            }
        ];

        await Riad.insertMany(testRiads);

        res.json({
            success: true,
            message: `${testRiads.length} riads de test créés avec succès`
        });
    } catch (error) {
        console.error('Erreur création données de test:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création des données de test'
        });
    }
});

// ================== GESTION DES ERREURS ==================

// Gestion des erreurs 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route non trouvée',
        path: req.originalUrl,
        method: req.method
    });
});

// Gestion des erreurs globales
app.use((error, req, res, next) => {
    console.error('Erreur globale:', error);

    // Erreur de validation MongoDB
    if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(err => err.message);
        return res.status(400).json({
            success: false,
            message: 'Données invalides',
            errors: messages
        });
    }

    // Erreur de duplication MongoDB
    if (error.code === 11000) {
        return res.status(400).json({
            success: false,
            message: 'Cette donnée existe déjà'
        });
    }

    // Erreur JWT
    if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Token invalide'
        });
    }

    res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Une erreur est survenue'
    });
});

// ================== DÉMARRAGE DU SERVEUR ==================

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`🚀 Serveur RiadFinder démarré sur le port ${PORT}`);
            console.log(`🔗 API Test: http://localhost:${PORT}/api/test`);
            console.log(`📊 Base de données: MongoDB connectée`);
            console.log(`🌱 Données de test: http://localhost:${PORT}/api/seed`);
            console.log(`📋 Endpoints disponibles:`);
            console.log(`   • Auth: /api/auth/login, /api/auth/register`);
            console.log(`   • Riads: /api/riads`);
            console.log(`   • Réservations: /api/bookings`);
            console.log(`   • Favoris: /api/favorites`);
            console.log(`   • Messages: /api/conversations, /api/messages`);
            console.log(`   • Mode hôte: /api/host/*`);
        });
    } catch (error) {
        console.error('❌ Erreur lors du démarrage du serveur:', error);
        process.exit(1);
    }
};

startServer();