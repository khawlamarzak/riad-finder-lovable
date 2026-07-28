// Seed d'authentification.
// Se connecte une fois avec le compte de test et sauvegarde l'état du navigateur
// (cookies + localStorage) dans playwright/.auth/auth.json, pour que d'autres
// tests puissent repartir de cet état au lieu de rejouer la connexion.
//
// ⚠️ LIMITE IMPORTANTE — voir la note en bas de fichier : dans cette application,
// recharger la page avec ce storageState ne suffit PAS à retrouver un écran
// connecté, car le token n'est pas relu au démarrage.

import { test, expect } from '@playwright/test';
import { TEST_EMAIL, TEST_PASSWORD, login } from './helpers/auth';

// Chemin relatif à la racine du projet (déjà couvert par .gitignore).
const AUTH_FILE = 'playwright/.auth/auth.json';

test.describe('Seed', () => {
  test('authentification et sauvegarde du storageState', async ({ page, context }) => {
    // 1-2. Se connecter et attendre l'écran connecté ('Casablanca' visible).
    //      Toute la mécanique est dans tests/helpers/auth.ts pour que les tests
    //      authentifiés puissent réutiliser exactement le même parcours.
    await login(page, TEST_EMAIL, TEST_PASSWORD);

    // 3. Vérifier qu'aucune erreur de connexion n'est affichée : sans ça, un
    //    changement d'écran partiel pourrait passer pour un succès.
    await expect(page.getByText('Email ou mot de passe incorrect')).toHaveCount(0);

    // 4. Vérifier que le token a bien été écrit dans le storage. Sur le web,
    //    AsyncStorage est implémenté par localStorage : c'est précisément ce
    //    que storageState() sait capturer.
    const token = await page.evaluate(() => window.localStorage.getItem('userToken'));
    expect(token, "le token 'userToken' doit être présent dans localStorage").toBeTruthy();

    // 7. Sauvegarder cookies + localStorage sur disque.
    await context.storageState({ path: AUTH_FILE });
  });
});

// ────────────────────────────────────────────────────────────────────────────
// NOTE SUR LA RÉUTILISATION DE auth.json
//
// Le fichier contient bien un token valide, mais le réinjecter via
// `test.use({ storageState: 'playwright/.auth/auth.json' })` ne suffit PAS
// à démarrer un test sur un écran connecté.
//
// Raison : la navigation décide public/privé à partir du store Redux
// (src/navigation/index.tsx : `const { token } = useSelector(...)`), et le
// store n'est jamais réhydraté depuis AsyncStorage au démarrage
// (src/store/index.ts — pas de redux-persist, aucun bootstrap dans App.tsx).
// Au chargement de la page, `state.auth.token` repart donc à `null` et
// l'application affiche l'accueil public, même avec le localStorage rempli.
//
// Tant que la réhydratation n'est pas implémentée côté application, les tests
// authentifiés doivent rejouer la connexion (extraire les étapes 1-5 ci-dessus
// dans un helper appelé en beforeEach).
// ────────────────────────────────────────────────────────────────────────────
