// seeds-test.js — Données de test pour Playwright
// Ce script AJOUTE seulement, il ne supprime rien.
// On peut le relancer autant de fois qu'on veut.

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// --- Le compte de test utilisé par les tests Playwright ---
const TEST_EMAIL = 'lala123@gmail.com';
const TEST_PASSWORD = '123456789';
const TEST_NAME = 'lala';

// --- Les riads qui doivent être en favoris ---
const FAVORIS = [
  'Riad Yasmine Palace',
  'Riad Océan Bleu',
  'Riad Atlas Authentique',
];

// --- Schémas (identiques à ceux du backend) ---
const User = mongoose.model('User', new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'user' },
  phone: String,
  avatar: String,
  isHost: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}));

const Riad = mongoose.model('Riad', new mongoose.Schema({
  name: String,
}, { strict: false }));

const Favorite = mongoose.model('Favorite', new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  riadId: mongoose.Schema.Types.ObjectId,
  addedAt: { type: Date, default: Date.now },
}));

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/riadfinder';
  await mongoose.connect(uri);
  console.log('✅ MongoDB connecté');

  // 1. Le compte de test : on le crée s'il n'existe pas
  let user = await User.findOne({ email: TEST_EMAIL });
  if (user) {
    console.log('ℹ️  Compte de test déjà présent');
  } else {
    user = await User.create({
      name: TEST_NAME,
      email: TEST_EMAIL,
      password: await bcrypt.hash(TEST_PASSWORD, 10),
      role: 'user',
    });
    console.log('✅ Compte de test créé : ' + TEST_EMAIL);
  }

  // 2. Les favoris : on ajoute ceux qui manquent
  let ajoutes = 0;
  for (const nom of FAVORIS) {
    const riad = await Riad.findOne({ name: nom });
    if (!riad) {
      console.log('⚠️  Riad introuvable : ' + nom + ' (lance d\'abord npm run seed)');
      continue;
    }
    const existe = await Favorite.findOne({ userId: user._id, riadId: riad._id });
    if (existe) {
      console.log('ℹ️  Favori déjà présent : ' + nom);
    } else {
      await Favorite.create({ userId: user._id, riadId: riad._id });
      console.log('✅ Favori ajouté : ' + nom);
      ajoutes++;
    }
  }

  const total = await Favorite.countDocuments({ userId: user._id });
  console.log('');
  console.log('📊 Résultat : ' + total + ' favoris au total (' + ajoutes + ' ajouté(s))');

  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Erreur :', err.message);
  process.exit(1);
});