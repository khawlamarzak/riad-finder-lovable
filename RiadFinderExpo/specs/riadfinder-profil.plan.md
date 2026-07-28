# Plan de test - Page Profil (RiadFinder)

## Application Overview

Ce plan couvre exclusivement l'onglet "Profil" (MainTabNavigator) de l'application web RiadFinder (http://localhost:8081). L'application n'hydrate pas la session depuis le localStorage au démarrage : chaque test DOIT rejouer la connexion via le helper `login(page)` défini dans `tests/helpers/auth.ts` (utilisé par `tests/seed.spec.ts`) plutôt que de réutiliser un `storageState`. Le helper : va sur BASE_URL, clique le bouton "Se connecter", attend le heading "Connexion", remplit `input[type="email"]` (lala123@gmail.com) et `input[type="password"]` (123456789), attend que le bouton "Se connecter" soit enabled, clique, puis attend que le texte "Casablanca" soit visible (preuve de connexion, écran Recherche).

Parcours vers l'onglet Profil : une fois connecté (écran Recherche affiché), cliquer le lien du role "link" nommé "Profil" dans la tablist du bas (`/Main/Profile`). La page affiche : (1) une carte d'en-tête avec un avatar générique (icône silhouette "account" de react-native-paper, pas de vraie photo), un bouton crayon superposé en bas à droite de l'avatar, le nom "lala", l'email "lala123@gmail.com" et un badge "👤 Membre depuis 2026" (voir anomalie ci-dessous) ; (2) une carte "Vos statistiques" avec 3 compteurs cliquables ("Réservations", "Favoris", "Riads visités", tous à 0 pour le compte de test au moment de l'exploration) ; (3) une carte "Actions rapides" avec 4 raccourcis (Réservations, Favoris, Messages, Paramètres) qui naviguent vers d'autres onglets/écrans (hors périmètre, non cliqués) ; (4) une carte "Compte" avec les boutons "Devenir hôte", "Modifier le profil", "Aide et support" et "Se déconnecter" ; (5) un pied de page "RiadFinder v1.0.0 / © 2024 RiadFinder". Quand le mode hôte est activé, une carte supplémentaire "Gestion hôte" apparaît (Ajouter Riad, Mes Riads, Réservations, Dashboard) et un badge "🏛️ Mode Hôte" s'ajoute à l'en-tête.

ANOMALIE CONFIRMÉE 1 (navigation cassée vers l'édition de profil) : le bouton crayon sur l'avatar ET le bouton "Modifier le profil" appellent tous les deux `navigation.navigate('EditProfileScreen')` (voir `src/screens/ProfileScreen.tsx`, fonction `handleUpdateProfile`). Cet écran n'existe dans aucun navigateur enregistré : chaque clic produit l'erreur console `The action 'NAVIGATE' with payload {"name":"EditProfileScreen"} was not handled by any navigator.` et ne produit AUCUN effet visuel (la page reste sur Profil). Reproduit deux fois (crayon puis bouton) pendant l'exploration. Conséquence : il n'existe aujourd'hui AUCUN moyen fonctionnel de modifier le nom, l'email, l'avatar ou tout autre champ du profil via l'UI web.

ANOMALIE CONFIRMÉE 2 (boutons non fonctionnels à cause d'un stub Alert.alert sur web) : les boutons "Se déconnecter" et "Aide et support" ne produisent AUCUN effet visible au clic (pas de navigation, pas de message, pas d'erreur console, l'utilisateur reste connecté sur la page Profil). Cause racine identifiée dans le code : `handleLogout` et `handleSupport` (dans `src/screens/ProfileScreen.tsx`) délèguent toute leur logique (l'appel `api.logout()`, le nettoyage d'AsyncStorage, `dispatch(logout())`, ou l'ouverture d'un lien mailto/tel) à des callbacks `onPress` de boutons internes à un `Alert.alert(...)`. Or `react-native-web` implémente `Alert.alert` comme un stub vide (`node_modules/react-native-web/dist/exports/Alert/index.js` : `static alert() {}`), donc aucune boîte de dialogue n'apparaît jamais sur le web et le code de déconnexion/support n'est donc jamais exécuté. Reproduit deux fois pour "Se déconnecter" (clic sans effet, toujours connecté) et une fois pour "Aide et support". Conséquence critique : IL EST IMPOSSIBLE DE SE DÉCONNECTER via l'UI web actuelle.

ANOMALIE CONFIRMÉE 3 (bascule "Devenir hôte" sans retour utilisateur) : cliquer "Devenir hôte" fonctionne réellement au niveau état (la carte "Gestion hôte" apparaît, le badge "🏛️ Mode Hôte" s'affiche, le libellé du bouton devient "Passer en mode client") car le changement d'état Redux est exécuté avant l'appel à `Alert.alert` dans `toggleHostMode`. Mais le message de confirmation censé suivre ("Mode hôte activé" / "Mode client") ne s'affiche jamais, pour la même raison que l'anomalie 2 (stub `Alert.alert`), donc les raccourcis "Ajouter un riad" / "Aller au dashboard" proposés dans ce message sont inaccessibles sur le web et l'utilisateur ne reçoit aucune confirmation visuelle explicite du changement de mode (mis à part le changement de l'UI de la page elle-même).

ANOMALIE CONFIRMÉE 4 (badge "Membre depuis" incorrect) : le badge affiche "Membre depuis {new Date().getFullYear()}" (ligne 322 de `src/screens/ProfileScreen.tsx`), c'est-à-dire TOUJOURS l'année civile courante au moment du rendu, et non la date réelle d'inscription du compte, alors que le modèle `User` (`src/store/slices/authSlice.ts`) expose bien un champ `createdAt` qui n'est jamais utilisé sur cet écran. Le badge affichait "Membre depuis 2026" au moment de l'exploration (2026-07-21), ce qui correspond à l'année du jour et non à une date d'inscription plausible.

Note (non-anomalie) : la carte "Vos statistiques" affichait 0/0/0 (Réservations/Favoris/Riads visités) pour le compte lala123@gmail.com pendant cette session d'exploration. Vérification via l'onglet réseau : la requête `GET /api/favorites/<userId>` déclenchée par le chargement de la page Profil a bien renvoyé `{"success":true,"data":[]}`, donc ces valeurs à 0 reflètent fidèlement la réponse API réelle observée pendant cette session et ne constituent pas un bug de synchronisation sur cette page (un éventuel écart avec un état "3 favoris" documenté dans une exploration antérieure de l'onglet Favoris traduit un changement de données côté backend entre sessions, pas un défaut de cette page).

Toutes les actions effectuées pendant l'exploration ont été annulées/restaurées : le mode hôte, activé temporairement pour observer la carte "Gestion hôte", a été désactivé via "Passer en mode client" avant la fin de l'exploration, ramenant la page Profil à son état initial exact (nom, email, badge, statistiques, absence de section "Gestion hôte", libellé "Devenir hôte").

## Test Scenarios

### 1. Profil

**Seed:** `tests/seed.spec.ts`

#### 1.1. Affichage des informations du profil

**File:** `tests/connecte/profil.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)` de `tests/helpers/auth.ts` (rejoue tout le parcours de connexion, ne pas utiliser storageState).
    - expect: L'utilisateur est connecté, l'écran Recherche est affiché avec le texte 'Casablanca' visible.
  2. Depuis l'écran Recherche, cliquer le lien 'Profil' (role link) dans la tablist du bas pour naviguer vers `/Main/Profile`.
    - expect: Le heading 'Profil' (niveau 1) est visible.
    - expect: L'onglet 'Profil' est marqué actif dans la tablist du bas.
  3. Observer la carte d'en-tête du profil : avatar, bouton crayon, nom, email, badge d'ancienneté.
    - expect: Un avatar générique (icône silhouette, pas de photo) est visible avec un petit bouton crayon superposé en bas à droite.
    - expect: Le nom affiché est 'lala'.
    - expect: L'email affiché est 'lala123@gmail.com'.
    - expect: Un badge '👤 Membre depuis <année>' est visible ; noter que l'année affichée correspond à l'année civile courante et non à une date d'inscription réelle (voir anomalie confirmée 4 dans l'Application Overview).
  4. Observer la carte 'Vos statistiques' : les 3 compteurs Réservations, Favoris, Riads visités.
    - expect: Les 3 compteurs sont visibles avec leurs libellés respectifs.
    - expect: Les valeurs affichées sont cohérentes avec l'état réel du compte au moment du test (à 0 pour un compte sans réservation ni favori actif ; documenter les valeurs exactes observées).
  5. Observer la carte 'Actions rapides' (Réservations, Favoris, Messages, Paramètres) SANS cliquer aucun de ces boutons (ils navigueraient hors du périmètre autorisé).
    - expect: Les 4 raccourcis sont visibles avec leur icône et leur libellé.
    - expect: Aucune navigation n'a lieu tant qu'aucun clic n'est effectué.
  6. Observer la carte 'Compte' listant les boutons 'Devenir hôte', 'Modifier le profil', 'Aide et support' et 'Se déconnecter', ainsi que le pied de page ('RiadFinder v1.0.0', '© 2024 RiadFinder').
    - expect: Les 4 boutons de la carte 'Compte' sont visibles et activés (non désactivés).
    - expect: Le pied de page affiche la version et le copyright de l'application.

#### 1.2. Bouton crayon de l'avatar : navigation cassée vers l'édition de profil

**File:** `tests/connecte/profil.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)`, puis naviguer vers l'onglet Profil.
    - expect: La page Profil est affichée avec l'avatar et son bouton crayon visibles.
  2. Écouter les messages de la console du navigateur avant de cliquer, puis cliquer le petit bouton crayon superposé sur l'avatar (icône 'pencil').
    - expect: CONSTAT D'ANOMALIE ATTENDU : une erreur console apparaît, du type "The action 'NAVIGATE' with payload {\"name\":\"EditProfileScreen\"} was not handled by any navigator." (voir anomalie confirmée 1 de l'Application Overview).
    - expect: Aucune navigation visible ne se produit : la page reste sur l'écran Profil (heading 'Profil' toujours visible), aucun formulaire d'édition n'apparaît.
  3. Vérifier que le reste de la page (nom, email, statistiques) est inchangé après ce clic manqué.
    - expect: Le nom 'lala' et l'email 'lala123@gmail.com' sont toujours affichés à l'identique, aucune donnée n'a été altérée.

#### 1.3. Bouton 'Modifier le profil' : même navigation cassée

**File:** `tests/connecte/profil.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)`, puis naviguer vers l'onglet Profil.
    - expect: La page Profil est affichée avec le bouton 'Modifier le profil' visible dans la carte 'Compte'.
  2. Cliquer le bouton 'Modifier le profil'.
    - expect: CONSTAT D'ANOMALIE ATTENDU : la même erreur console 'EditProfileScreen' non gérée par un navigateur apparaît que pour le bouton crayon (voir anomalie confirmée 1).
    - expect: Aucun formulaire d'édition n'apparaît, aucun champ (nom, email, téléphone, ville, etc.) ne devient éditable : la page reste strictement identique à son état avant le clic.
  3. Confirmer qu'aucun état persistant n'a changé (nom, email, statistiques identiques à avant le clic).
    - expect: Toutes les informations affichées sur la page Profil restent identiques à celles observées avant le clic sur 'Modifier le profil'.

#### 1.4. Bascule 'Devenir hôte' / 'Passer en mode client' et restauration de l'état initial

**File:** `tests/connecte/profil.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)`, puis naviguer vers l'onglet Profil. Vérifier l'état initial : badge de tête ne contenant PAS 'Mode Hôte', bouton 'Devenir hôte' visible dans la carte 'Compte', et absence de la carte 'Gestion hôte'.
    - expect: L'état initial (mode client) est confirmé avant toute action.
  2. Cliquer le bouton 'Devenir hôte'.
    - expect: Un badge '🏛️ Mode Hôte' apparaît dans l'en-tête, à côté du badge 'Membre depuis'.
    - expect: Une nouvelle carte 'Gestion hôte' apparaît avec 4 raccourcis : 'Ajouter Riad', 'Mes Riads', 'Réservations', 'Dashboard'.
    - expect: Le bouton précédemment intitulé 'Devenir hôte' est désormais intitulé 'Passer en mode client'.
    - expect: CONSTAT D'ANOMALIE ATTENDU : aucun message de confirmation ('Mode hôte activé...') ne s'affiche à l'écran malgré le changement d'état réussi (voir anomalie confirmée 3 de l'Application Overview, due au stub `Alert.alert` sur le web).
  3. Ne cliquer sur AUCUN des raccourcis de la nouvelle carte 'Gestion hôte' (ils navigueraient hors du périmètre Profil). Se contenter d'observer leur présence.
    - expect: Les 4 raccourcis 'Gestion hôte' sont visibles avec leurs icônes et libellés respectifs, sans qu'aucune navigation n'ait été déclenchée.
  4. Restauration : cliquer le bouton 'Passer en mode client' pour désactiver le mode hôte et revenir à l'état initial.
    - expect: Le badge '🏛️ Mode Hôte' disparaît de l'en-tête.
    - expect: La carte 'Gestion hôte' disparaît entièrement.
    - expect: Le bouton redevient intitulé 'Devenir hôte'.
    - expect: CONSTAT D'ANOMALIE ATTENDU (cohérent avec l'étape 2) : aucun message de confirmation ('Mode client...') ne s'affiche non plus lors de ce retour en arrière.
  5. Vérifier que l'état final de la page correspond exactement à l'état initial relevé en préambule (nom, email, badge, statistiques, absence de section 'Gestion hôte').
    - expect: La page Profil est revenue à son état initial exact, sans résidu visuel du mode hôte.

#### 1.5. Bouton 'Aide et support' : aucun effet visible (bug Alert.alert sur web)

**File:** `tests/connecte/profil.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)`, puis naviguer vers l'onglet Profil.
    - expect: La page Profil est affichée avec le bouton 'Aide et support' visible.
  2. Cliquer le bouton 'Aide et support'.
    - expect: CONSTAT D'ANOMALIE ATTENDU : aucune boîte de dialogue, aucun menu de choix (Email / Téléphone / Annuler), aucune navigation, et aucune erreur console ne se produisent. La page reste visuellement identique, seul le bouton passe dans un état 'actif'/focus (voir anomalie confirmée 2 de l'Application Overview).
  3. Vérifier qu'aucun lien mailto:/tel: n'a été ouvert (pas de nouvel onglet, pas de tentative de navigation hors de l'application) et que la page Profil est inchangée.
    - expect: Aucune navigation hors de l'application ne s'est produite ; la page Profil reste affichée à l'identique.

#### 1.6. Bouton 'Se déconnecter' : la déconnexion ne fonctionne pas sur le web (bug critique)

**File:** `tests/connecte/profil.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)`, puis naviguer vers l'onglet Profil. Relever l'état connecté (nom 'lala', email 'lala123@gmail.com', tablist du bas avec 5 onglets connectés visible).
    - expect: L'état connecté est confirmé avant toute action sur le bouton de déconnexion.
  2. Cliquer le bouton 'Se déconnecter'.
    - expect: CONSTAT D'ANOMALIE ATTENDU (critique) : rien ne se produit. Aucune boîte de dialogue de confirmation ('Êtes-vous sûr de vouloir vous déconnecter ?') n'apparaît, aucune navigation vers l'écran de connexion ou l'accueil public n'a lieu, aucune erreur console n'est levée. Le nom 'lala', l'email et la tablist connectée restent affichés à l'identique (voir anomalie confirmée 2 de l'Application Overview).
  3. Attendre 1 à 2 secondes (pour exclure un effet asynchrone différé), puis re-vérifier l'état de la page.
    - expect: Aucun changement différé ne se produit : l'utilisateur reste connecté, toujours sur la page Profil.
  4. Cliquer une seconde fois le bouton 'Se déconnecter' pour confirmer que le comportement n'est pas un flake ponctuel.
    - expect: Le même comportement (aucun effet) est reproduit de façon stable : l'utilisateur reste connecté sur la page Profil après ce second clic également.
  5. Aucune restauration n'est nécessaire : puisque le clic sur 'Se déconnecter' ne modifie aucun état (l'utilisateur n'a jamais été réellement déconnecté), la page Profil est déjà dans son état initial à l'issue de ce scénario.
    - expect: L'utilisateur est toujours connecté et la page Profil affiche les mêmes informations qu'au début du scénario.
