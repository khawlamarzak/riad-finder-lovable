// spec: specs/riadfinder-profil.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { login } from '../helpers/auth';

test.describe('Page Profil (connecté)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('affiche les informations du profil', async ({ page }) => {
    // 2. Depuis l'écran Recherche, cliquer le lien 'Profil' (role link) dans la tablist du bas
    //    pour naviguer vers /Main/Profile.
    await page.getByRole('link', { name: 'Profil' }).click();
    await expect(page.getByRole('heading', { name: 'Profil' })).toBeVisible();
    // La tablist web n'expose ni aria-selected ni aria-current, et le focus reçu par le lien
    // cliqué n'est pas fiable cross-browser (webkit ne focus pas le lien après un clic). Le
    // titre de document ('Profil'), mis à jour par React Navigation à chaque écran, est en
    // revanche un indicateur stable et distinctif de l'onglet actif sur les 3 navigateurs.
    await expect(page).toHaveTitle('Profil');

    // 3. Observer la carte d'en-tête du profil : avatar, bouton crayon, nom, email, badge d'ancienneté.
    //    Le bouton crayon superposé (icône '󰏫', sans libellé accessible) atteste la présence de
    //    l'avatar générique (icône silhouette) juste à côté.
    await expect(page.getByRole('button').filter({ hasText: '󰏫' })).toBeVisible();
    await expect(page.getByText('lala', { exact: true })).toBeVisible();
    await expect(page.getByText('lala123@gmail.com')).toBeVisible();
    // BUG connu (anomalie confirmée 4) : le badge affiche toujours l'année civile courante
    // (new Date().getFullYear()) au lieu de user.createdAt. On vérifie ici seulement sa présence,
    // sans asserter une année précise correcte (couvert par un test dédié test.fail() plus bas).
    await expect(page.getByText('👤 Membre depuis')).toBeVisible();

    // 4. Observer la carte 'Vos statistiques' : les 3 compteurs Réservations, Favoris, Riads visités.
    await expect(page.getByText('Réservations').first()).toBeVisible();
    await expect(page.getByText('Favoris').first()).toBeVisible();
    await expect(page.getByText('Riads visités')).toBeVisible();
    // La valeur de chaque compteur dépend de l'état seedé du compte de test : '0' en local, mais
    // potentiellement non nulle en CI (le compte de test y a 3 favoris seedés côté backend, cf.
    // favoris.spec.ts qui asserte 3 favoris : Riad Yasmine Palace, Riad Atlas Authentique, Riad
    // Océan Bleu). On n'asserte donc pas une valeur figée ('0' ou '3'), mais le FORMAT numérique de
    // chacun des 3 compteurs. Les libellés 'Réservations' et 'Favoris' ne sont pas uniques sur la
    // page (répétés dans la carte 'Actions rapides' et la tablist du bas), donc on scope d'abord à
    // la carte 'Vos statistiques' (le conteneur du titre) avant de retrouver, pour chaque libellé,
    // son compteur associé (nœud frère affichant un entier, ex. regex /^\d+$/).
    const statsCard = page.getByText('Vos statistiques', { exact: true }).locator('..');
    for (const label of ['Réservations', 'Favoris', 'Riads visités']) {
      const statItem = statsCard.getByText(label, { exact: true }).locator('..');
      const counter = statItem.getByText(/^\d+$/);
      await expect(counter).toHaveCount(1);
      await expect(counter).toHaveText(/^\d+$/);
    }

    // 5. Observer la carte 'Actions rapides' (Réservations, Favoris, Messages, Paramètres) SANS
    //    cliquer aucun de ces boutons (ils navigueraient hors du périmètre autorisé).
    await expect(page.getByText('Actions rapides')).toBeVisible();
    // 'Messages' existe aussi comme lien dans la tablist du bas : .first() cible le libellé
    // de la carte 'Actions rapides' et lève l'ambiguïté strict-mode (même motif qu'au-dessus).
    await expect(page.getByText('Messages').first()).toBeVisible();
    await expect(page.getByText('Paramètres')).toBeVisible();

    // 6. Observer la carte 'Compte' listant les boutons 'Devenir hôte', 'Modifier le profil',
    //    'Aide et support' et 'Se déconnecter', ainsi que le pied de page.
    await expect(page.getByRole('button', { name: 'Devenir hôte' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Modifier le profil' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Aide et support' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Se déconnecter' })).toBeEnabled();
    await expect(page.getByText('RiadFinder v1.0.0')).toBeVisible();
    await expect(page.getByText('© 2024 RiadFinder')).toBeVisible();
  });

  // BUG connu (anomalie confirmée 1) : le bouton crayon appelle
  // navigation.navigate('EditProfileScreen'), un écran non enregistré dans aucun navigateur
  // (ProfileScreen.tsx, handleUpdateProfile). Le clic ne produit aucun effet visuel, seulement une
  // erreur console "The action 'NAVIGATE' with payload {"name":"EditProfileScreen"} was not
  // handled by any navigator." Test écrit pour le comportement ATTENDU (ouverture d'un formulaire
  // d'édition) ; passera une fois EditProfileScreen implémenté et enregistré.
  test("le bouton crayon de l'avatar ouvre un formulaire d'édition du profil", async ({ page }) => {
    test.fail();

    // 1. Préambule (rappel) : se connecter avec login(page), puis naviguer vers l'onglet Profil.
    await page.getByRole('link', { name: 'Profil' }).click();
    await expect(page.getByRole('heading', { name: 'Profil' })).toBeVisible();
    const pencilButton = page.getByRole('button').filter({ hasText: '󰏫' });
    await expect(pencilButton).toBeVisible();

    // 2. Écouter les messages de la console du navigateur avant de cliquer, puis cliquer le petit
    //    bouton crayon superposé sur l'avatar (icône 'pencil').
    await pencilButton.click();

    // ASSERTION ATTENDUE (comportement correct, échoue aujourd'hui) : un formulaire d'édition du
    // profil devrait apparaître, avec au moins un champ texte éditable (par ex. pour le nom).
    await expect(page.locator('input[type="text"]')).toBeVisible();
  });

  // BUG connu (anomalie confirmée 1) : le bouton 'Modifier le profil' appelle lui aussi
  // navigation.navigate('EditProfileScreen'), avec la même erreur console non gérée que le bouton
  // crayon. Test écrit pour le comportement ATTENDU (ouverture d'un formulaire d'édition) ;
  // passera une fois EditProfileScreen implémenté et enregistré.
  test("le bouton 'Modifier le profil' ouvre un formulaire d'édition du profil", async ({ page }) => {
    test.fail();

    // 1. Préambule (rappel) : se connecter avec login(page), puis naviguer vers l'onglet Profil.
    await page.getByRole('link', { name: 'Profil' }).click();
    const editProfileButton = page.getByRole('button', { name: 'Modifier le profil' });
    await expect(editProfileButton).toBeVisible();

    // 2. Cliquer le bouton 'Modifier le profil'.
    await editProfileButton.click();

    // ASSERTION ATTENDUE (comportement correct, échoue aujourd'hui) : un formulaire d'édition du
    // profil devrait apparaître, avec au moins un champ texte éditable (par ex. pour le nom).
    await expect(page.locator('input[type="text"]')).toBeVisible();
  });

  test("la bascule 'Devenir hôte' / 'Passer en mode client' change l'état et se restaure", async ({ page }) => {
    // 1. Préambule (rappel) : se connecter avec login(page), puis naviguer vers l'onglet Profil.
    //    Vérifier l'état initial : badge de tête ne contenant PAS 'Mode Hôte', bouton
    //    'Devenir hôte' visible, absence de la carte 'Gestion hôte'.
    await page.getByRole('link', { name: 'Profil' }).click();
    await expect(page.getByRole('button', { name: 'Devenir hôte' })).toBeVisible();
    await expect(page.getByText('🏛️ Mode Hôte')).toHaveCount(0);
    await expect(page.getByText('Gestion hôte')).toHaveCount(0);

    // 2. Cliquer le bouton 'Devenir hôte'.
    await page.getByRole('button', { name: 'Devenir hôte' }).click();

    await expect(page.getByText('🏛️ Mode Hôte')).toBeVisible();
    await expect(page.getByText('Gestion hôte')).toBeVisible();
    const backToClientButton = page.getByRole('button', { name: 'Passer en mode client' });
    await expect(backToClientButton).toBeVisible();

    // 3. Ne cliquer sur AUCUN des raccourcis de la nouvelle carte 'Gestion hôte' (ils
    //    navigueraient hors du périmètre Profil). Se contenter d'observer leur présence.
    await expect(page.getByText('Ajouter Riad')).toBeVisible();
    await expect(page.getByText('Mes Riads')).toBeVisible();
    await expect(page.getByText('Dashboard')).toBeVisible();

    // 4. Restauration : cliquer le bouton 'Passer en mode client' pour désactiver le mode hôte et
    //    revenir à l'état initial.
    await backToClientButton.click();

    // 5. Vérifier que l'état final de la page correspond exactement à l'état initial relevé en
    //    préambule (absence de badge Mode Hôte, absence de la carte 'Gestion hôte', bouton
    //    redevenu 'Devenir hôte').
    await expect(page.getByText('🏛️ Mode Hôte')).toHaveCount(0);
    await expect(page.getByText('Gestion hôte')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Devenir hôte' })).toBeVisible();
  });

  // BUG connu (anomalie confirmée 2) : le clic sur 'Aide et support' ne produit aucun effet
  // visible sur le web. Cause racine : handleSupport délègue toute sa logique (ouverture d'un
  // menu Email/Téléphone/Annuler) à des callbacks onPress internes à un Alert.alert(...), or
  // react-native-web implémente Alert.alert comme un stub vide (static alert() {}), donc aucune
  // boîte de dialogue n'apparaît jamais. Test écrit pour le comportement ATTENDU (ouverture d'un
  // dialogue/menu d'aide) ; passera une fois Alert.alert remplacé par une implémentation web
  // fonctionnelle.
  test("le bouton 'Aide et support' ouvre un dialogue d'aide", async ({ page }) => {
    test.fail();

    // 1. Préambule (rappel) : se connecter avec login(page), puis naviguer vers l'onglet Profil.
    await page.getByRole('link', { name: 'Profil' }).click();
    const helpButton = page.getByRole('button', { name: 'Aide et support' });
    await expect(helpButton).toBeVisible();

    // 2. Cliquer le bouton 'Aide et support'.
    await helpButton.click();

    // ASSERTION ATTENDUE (comportement correct, échoue aujourd'hui) : un dialogue/menu proposant
    // Email / Téléphone / Annuler devrait apparaître.
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  // BUG connu et CRITIQUE (anomalie confirmée 2) : le clic sur 'Se déconnecter' ne produit aucun
  // effet visible sur le web. Cause racine : handleLogout délègue tout son travail (api.logout(),
  // nettoyage AsyncStorage, dispatch(logout())) à un callback onPress interne à un
  // Alert.alert(...), or Alert.alert est un stub vide sur react-native-web. Il est donc
  // aujourd'hui impossible de se déconnecter via l'UI web. Test écrit pour le comportement
  // ATTENDU (déconnexion réelle, retour à l'accueil public) ; passera une fois Alert.alert
  // remplacé par une implémentation web fonctionnelle.
  test("le bouton 'Se déconnecter' déconnecte réellement l'utilisateur", async ({ page }) => {
    test.fail();

    // 1. Préambule (rappel) : se connecter avec login(page), puis naviguer vers l'onglet Profil.
    //    Relever l'état connecté (nom 'lala' visible).
    await page.getByRole('link', { name: 'Profil' }).click();
    await expect(page.getByText('lala', { exact: true })).toBeVisible();
    const logoutButton = page.getByRole('button', { name: 'Se déconnecter' });
    await expect(logoutButton).toBeVisible();

    // 2. Cliquer le bouton 'Se déconnecter'.
    await logoutButton.click();

    // ASSERTION ATTENDUE (comportement correct, échoue aujourd'hui) : l'utilisateur devrait être
    // déconnecté et ramené à l'accueil public / écran de connexion (bouton 'Se connecter'
    // visible), et le nom 'lala' ne devrait plus être affiché.
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
    await expect(page.getByText('lala', { exact: true })).toHaveCount(0);
  });

  // BUG connu (anomalie confirmée 4) : le badge affiche 'Membre depuis {new Date().getFullYear()}'
  // (ProfileScreen.tsx, ligne 322), c'est-à-dire toujours l'année civile courante au moment du
  // rendu, et non la date réelle d'inscription (le champ user.createdAt du modèle User, exposé
  // dans authSlice.ts, n'est jamais utilisé sur cet écran). Test écrit pour le comportement
  // ATTENDU (badge reflétant user.createdAt) ; passera une fois le badge corrigé pour utiliser
  // cette donnée plutôt que l'année civile courante.
  test("le badge 'Membre depuis' reflète la date réelle d'inscription et non l'année courante", async ({ page }) => {
    test.fail();

    // Préambule (rappel) : se connecter avec login(page), puis naviguer vers l'onglet Profil.
    await page.getByRole('link', { name: 'Profil' }).click();

    // Le badge est un unique nœud texte '👤 Membre depuis <année>' (millésime issu de
    // new Date().getFullYear(), cf. ProfileScreen.tsx:322). On cible ce nœud et on vérifie son contenu.
    // ASSERTION ATTENDUE (échoue aujourd'hui) : le badge ne doit PAS afficher l'année civile courante ;
    // il devrait refléter l'année réelle d'inscription (user.createdAt). Aujourd'hui il l'affiche.
    const currentYear = String(new Date().getFullYear());
    const membreBadge = page.getByText('Membre depuis');
    await expect(membreBadge).toBeVisible();
    await expect(membreBadge).not.toContainText(currentYear);
  });
});
