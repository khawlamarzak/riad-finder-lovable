# Plan de test - Pages publiques RiadFinder (Accueil, Inscription, Connexion)

## Application Overview

RiadFinder est une application web (Expo/React Native Web) de réservation de riads au Maroc. Ce plan couvre exclusivement les 3 pages publiques accessibles sans authentification : la page d'accueil (Home), la page d'inscription (Inscription) et la page de connexion (Connexion). Aucun compte réel n'est créé et aucune connexion réelle n'est effectuée durant ces tests ; seules des données invalides/inexistantes sont utilisées pour déclencher les validations et messages d'erreur.

Éléments identifiés lors de l'exploration :
- Accueil : titre "🏛️ RiadFinder", sous-titre, et 3 boutons ("Se connecter", "Créer un compte", "Explorer sans compte"). Le bouton "Explorer sans compte" tente de naviguer vers un écran "Search" non enregistré dans le navigateur (erreur console, aucune navigation visible) : bug/fonctionnalité incomplète à surveiller.
- Inscription : champs "Nom complet", "Email", "Mot de passe" (avec icône œil pour afficher/masquer), "Confirmer le mot de passe" (idem), bouton "Créer un compte", séparateur "ou", boutons "S'inscrire avec Google/Facebook", lien "Se connecter" et bouton retour. Le bouton de soumission n'est jamais désactivé. Messages de validation observés dans l'ordre de priorité : champs vides -> "Veuillez remplir tous les champs" ; email invalide -> "Veuillez entrer un email valide" ; mots de passe différents -> "Les mots de passe ne correspondent pas" ; mot de passe < 6 caractères -> "Le mot de passe doit contenir au moins 6 caractères".
- Connexion : champs "Email", "Mot de passe" (icône œil), lien "Mot de passe oublié ?" (BUG : provoque une erreur de navigation vers un écran "ForgotPassword" non implémenté, sans retour visuel utilisateur), bouton "Se connecter" DÉSACTIVÉ par défaut et tant qu'un des deux champs est vide, activé dès que les deux contiennent du texte (sans validation de format préalable), séparateur "ou", boutons "Continuer avec Google/Facebook", lien "Créer un compte" et bouton retour. Messages observés : email invalide -> "Veuillez entrer un email valide" ; mot de passe < 6 caractères -> message dédié ; identifiants valides en format mais inexistants -> "Email ou mot de passe incorrect" (401 sur POST http://localhost:5000/api/auth/login).
- BUG transverse détecté : lorsqu'une erreur de validation est affichée sur la page Inscription puis que l'utilisateur clique sur le lien "Se connecter", le message d'erreur de la page précédente ("Veuillez remplir tous les champs") apparaît immédiatement sur la page Connexion sans qu'aucune soumission n'y ait été faite — suggère un état d'erreur partagé/persistant entre les deux écrans.
- Le bouton retour en haut à gauche change de libellé selon l'historique de navigation (ex: "Home, back" ou "Inscription, back"), ce qui reflète une pile de navigation React Navigation.

## Test Scenarios

### 1. Page d'accueil (Home)

**Seed:** `tests/seed.spec.ts`

#### 1.1. Affichage initial de la page d'accueil

**File:** `tests/accueil.spec.ts`

**Steps:**
  1. Naviguer vers http://localhost:8081
    - expect: Le titre de la page ou un élément affiche 'Home' / le contenu 'RiadFinder' est visible
  2. Observer le contenu de la page
    - expect: Le texte '🏛️ RiadFinder' est visible
    - expect: Le sous-titre '🇲🇦 Découvrez l'authenticité du Maroc Réservez les plus beaux riads traditionnels' est visible
    - expect: Les 3 boutons 'Se connecter', 'Créer un compte' et 'Explorer sans compte' sont visibles et activés

#### 1.2. Navigation vers la page d'inscription depuis l'accueil

**File:** `tests/accueil.spec.ts`

**Steps:**
  1. Depuis la page d'accueil, cliquer sur le bouton 'Créer un compte'
    - expect: La page 'Inscription' s'affiche avec le titre 'Créer un compte' et les champs du formulaire

#### 1.3. Navigation vers la page de connexion depuis l'accueil

**File:** `tests/accueil.spec.ts`

**Steps:**
  1. Depuis la page d'accueil, cliquer sur le bouton 'Se connecter'
    - expect: La page 'Connexion' s'affiche avec le titre 'Connexion' et les champs Email/Mot de passe

#### 1.4. Clic sur 'Explorer sans compte' (cas limite - fonctionnalité incomplète)

**File:** `tests/accueil.spec.ts`

**Steps:**
  1. Depuis la page d'accueil, cliquer sur le bouton 'Explorer sans compte'
    - expect: Aucun crash visible de l'application (l'interface reste utilisable)
    - expect: Une erreur de navigation ('Search' non géré par le navigateur) peut apparaître dans la console : documenter ce comportement comme anomalie connue sans faire échouer le test sur ce point précis, ou marquer le test en échec attendu (test.fail) si l'équipe considère cela comme un bug bloquant

#### 1.5. Persistance de l'état après rafraîchissement de la page d'accueil

**File:** `tests/accueil.spec.ts`

**Steps:**
  1. Charger la page d'accueil, puis la recharger (F5 / reload)
    - expect: La page d'accueil s'affiche de nouveau correctement avec les 3 boutons, sans erreur ni écran blanc

### 2. Page d'inscription

**Seed:** `tests/seed.spec.ts`

#### 2.1. Affichage des éléments du formulaire d'inscription

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Naviguer vers l'accueil puis cliquer sur 'Créer un compte'
    - expect: La page Inscription s'affiche
  2. Vérifier la présence des éléments du formulaire
    - expect: Champ 'Nom complet' visible
    - expect: Champ 'Email' visible
    - expect: Champ 'Mot de passe' visible avec icône de visibilité
    - expect: Champ 'Confirmer le mot de passe' visible avec icône de visibilité
    - expect: Bouton 'Créer un compte' visible et cliquable
    - expect: Séparateur 'ou' visible
    - expect: Boutons 'S'inscrire avec Google' et 'S'inscrire avec Facebook' visibles
    - expect: Lien 'Vous avez déjà un compte ? Se connecter' visible
    - expect: Bouton de retour visible en haut de la page

#### 2.2. Soumission du formulaire vide affiche une erreur de champs obligatoires

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Sur la page Inscription, cliquer directement sur le bouton 'Créer un compte' sans remplir aucun champ
    - expect: Le message 'Veuillez remplir tous les champs' s'affiche
    - expect: Aucune navigation ni création de compte n'a lieu

#### 2.3. Email au format invalide

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Remplir 'Nom complet' avec 'Test User', 'Email' avec 'email-invalide', 'Mot de passe' avec '123', 'Confirmer le mot de passe' avec '456'
  2. Cliquer sur 'Créer un compte'
    - expect: Le message 'Veuillez entrer un email valide' s'affiche

#### 2.4. Mots de passe différents

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Remplir 'Nom complet' avec 'Test User', 'Email' avec 'test@example.com', 'Mot de passe' avec '123', 'Confirmer le mot de passe' avec '456'
  2. Cliquer sur 'Créer un compte'
    - expect: Le message 'Les mots de passe ne correspondent pas' s'affiche

#### 2.5. Mot de passe trop court (moins de 6 caractères)

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Remplir 'Nom complet' avec 'Test User', 'Email' avec 'test@example.com', 'Mot de passe' avec '123', 'Confirmer le mot de passe' avec '123' (identiques)
  2. Cliquer sur 'Créer un compte'
    - expect: Le message 'Le mot de passe doit contenir au moins 6 caractères' s'affiche

#### 2.6. Bascule de visibilité du mot de passe

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Saisir une valeur dans le champ 'Mot de passe'
    - expect: Le champ masque la saisie par défaut (type password)
  2. Cliquer sur l'icône œil du champ 'Mot de passe'
    - expect: Le contenu du champ devient visible en clair (type text)
  3. Cliquer à nouveau sur l'icône œil
    - expect: Le contenu redevient masqué (type password)

#### 2.7. Bascule de visibilité de la confirmation du mot de passe

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Saisir une valeur dans le champ 'Confirmer le mot de passe'
    - expect: Le champ masque la saisie par défaut
  2. Cliquer sur l'icône œil correspondante
    - expect: Le contenu devient visible en clair, puis peut être masqué à nouveau via un second clic

#### 2.8. Champ 'Nom complet' avec valeurs limites (espaces, caractères spéciaux, texte très long)

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Remplir 'Nom complet' avec une chaîne ne contenant que des espaces, avec l'email et les mots de passe valides
    - expect: Documenter si le champ est accepté ou si un message d'erreur spécifique apparaît (comportement à valider avec l'équipe produit)
  2. Remplir 'Nom complet' avec des caractères spéciaux (ex: 'Jean-Éàôç@#$') et un texte très long (200+ caractères)
    - expect: Le champ accepte la saisie sans planter l'interface (pas de crash JS visible dans la console)

#### 2.9. Email avec espaces ou casse mixte

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Remplir 'Email' avec '  Test@Example.COM  ' (espaces en début/fin, casse mixte) et les autres champs avec des valeurs valides
  2. Cliquer sur 'Créer un compte'
    - expect: Documenter le comportement observé : soit la validation d'email échoue, soit la valeur est acceptée (trim/normalisation attendue côté client ou serveur)

#### 2.10. Le bouton 'Créer un compte' n'est jamais désactivé

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Arriver sur la page Inscription sans remplir aucun champ
    - expect: Le bouton 'Créer un compte' est visible et cliquable (non désactivé), contrairement au bouton de la page Connexion

#### 2.11. Navigation vers la page de connexion depuis le lien en bas de page

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Sur la page Inscription, cliquer sur le lien 'Se connecter' en bas de page
    - expect: La page Connexion s'affiche

#### 2.12. Navigation retour vers l'accueil via le bouton retour

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Sur la page Inscription atteinte depuis l'accueil, cliquer sur le bouton de retour en haut à gauche
    - expect: La page d'accueil s'affiche de nouveau

#### 2.13. Rafraîchissement de la page pendant la saisie

**File:** `tests/inscription.spec.ts`

**Steps:**
  1. Remplir partiellement le formulaire d'inscription puis recharger la page (F5)
    - expect: Le formulaire revient à l'état vide/initial, sans conserver les valeurs saisies ni afficher d'erreur JavaScript

### 3. Page de connexion

**Seed:** `tests/seed.spec.ts`

#### 3.1. Affichage des éléments du formulaire de connexion

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Naviguer vers l'accueil puis cliquer sur 'Se connecter'
    - expect: La page Connexion s'affiche
  2. Vérifier la présence des éléments du formulaire
    - expect: Champ 'Email' visible
    - expect: Champ 'Mot de passe' visible avec icône de visibilité
    - expect: Lien 'Mot de passe oublié ?' visible
    - expect: Bouton 'Se connecter' visible mais désactivé
    - expect: Séparateur 'ou' visible
    - expect: Boutons 'Continuer avec Google' et 'Continuer avec Facebook' visibles
    - expect: Lien 'Vous n'avez pas de compte ? Créer un compte' visible
    - expect: Bouton de retour visible en haut de la page

#### 3.2. Le bouton 'Se connecter' est désactivé par défaut

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Arriver sur la page Connexion sans remplir aucun champ
    - expect: Le bouton 'Se connecter' est à l'état désactivé (disabled)

#### 3.3. Le bouton reste désactivé si seul l'email est renseigné

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir uniquement le champ 'Email' avec 'test@example.com', laisser le mot de passe vide
    - expect: Le bouton 'Se connecter' reste désactivé

#### 3.4. Le bouton reste désactivé si seul le mot de passe est renseigné

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir uniquement le champ 'Mot de passe' avec '123456', laisser l'email vide
    - expect: Le bouton 'Se connecter' reste désactivé

#### 3.5. Le bouton devient actif quand les deux champs sont renseignés

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir 'Email' avec 'test@example.com' et 'Mot de passe' avec '123456'
    - expect: Le bouton 'Se connecter' devient actif/cliquable, même si le format n'a pas encore été validé côté serveur

#### 3.6. Soumission avec un email au format invalide

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir 'Email' avec 'email-invalide' et 'Mot de passe' avec '123456'
  2. Cliquer sur 'Se connecter'
    - expect: Le message 'Veuillez entrer un email valide' s'affiche

#### 3.7. Soumission avec un mot de passe trop court

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir 'Email' avec 'test@example.com' et 'Mot de passe' avec '123'
  2. Cliquer sur 'Se connecter'
    - expect: Le message 'Le mot de passe doit contenir au moins 6 caractères' s'affiche

#### 3.8. Soumission avec des identifiants valides en format mais inexistants

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir 'Email' avec 'nonexistent-user-xyz@example.com' et 'Mot de passe' avec '123456'
  2. Cliquer sur 'Se connecter'
    - expect: Le message 'Email ou mot de passe incorrect' s'affiche
    - expect: Aucune redirection vers une zone connectée n'a lieu

#### 3.9. Bascule de visibilité du mot de passe sur la page connexion

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Saisir une valeur dans le champ 'Mot de passe'
    - expect: La saisie est masquée par défaut
  2. Cliquer sur l'icône œil
    - expect: Le mot de passe devient visible en clair (le type de l'input passe de 'password' à 'text')

#### 3.10. Clic sur 'Mot de passe oublié ?' (cas limite - fonctionnalité potentiellement non implémentée)

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Sur la page Connexion, cliquer sur le lien 'Mot de passe oublié ?'
    - expect: Documenter le comportement observé : aucune page de réinitialisation ne s'affiche actuellement et une erreur de navigation ('ForgotPassword' non géré) apparaît en console sans retour visuel pour l'utilisateur — signaler comme anomalie à corriger ou marquer le test comme 'à corriger' (test.fixme) en attendant l'implémentation
    - expect: L'application ne plante pas et reste utilisable après le clic

#### 3.11. Navigation vers la page d'inscription depuis le lien en bas de page

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Sur la page Connexion, cliquer sur le lien 'Créer un compte' en bas de page
    - expect: La page Inscription s'affiche

#### 3.12. Navigation retour vers l'accueil via le bouton retour

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Sur la page Connexion atteinte depuis l'accueil, cliquer sur le bouton de retour en haut à gauche
    - expect: La page d'accueil s'affiche de nouveau

#### 3.13. Rafraîchissement de la page pendant la saisie

**File:** `tests/connexion.spec.ts`

**Steps:**
  1. Remplir partiellement le formulaire de connexion puis recharger la page (F5)
    - expect: Le formulaire revient à l'état vide/initial et le bouton 'Se connecter' redevient désactivé

### 4. Navigation croisée et régression (cas transverses)

**Seed:** `tests/seed.spec.ts`

#### 4.1. Aller-retour Accueil -> Inscription -> Accueil ne conserve pas de données

**File:** `tests/navigation-croisee.spec.ts`

**Steps:**
  1. Depuis l'accueil, aller sur Inscription, remplir partiellement le formulaire, revenir à l'accueil via le bouton retour, puis retourner sur Inscription en cliquant à nouveau sur 'Créer un compte'
    - expect: Le formulaire d'inscription est vide (les anciennes saisies ne sont pas restaurées)

#### 4.2. Régression - persistance non désirée d'un message d'erreur entre Inscription et Connexion

**File:** `tests/navigation-croisee.spec.ts`

**Steps:**
  1. Sur la page Inscription, cliquer sur 'Créer un compte' avec tous les champs vides pour déclencher le message 'Veuillez remplir tous les champs'
    - expect: Le message d'erreur s'affiche sur la page Inscription
  2. Cliquer immédiatement sur le lien 'Se connecter' en bas de page (sans recharger la page)
    - expect: La page Connexion s'affiche SANS message d'erreur préexistant (comportement attendu)
    - expect: Si le message 'Veuillez remplir tous les champs' apparaît sur la page Connexion sans qu'aucune soumission n'y ait été faite, consigner ceci comme un bug de persistance d'état partagé entre écrans à corriger

#### 4.3. Navigations répétées entre Connexion et Inscription restent stables

**File:** `tests/navigation-croisee.spec.ts`

**Steps:**
  1. Depuis l'accueil, alterner au moins 3 fois entre la page Connexion et la page Inscription via les liens de bas de page ('Se connecter' / 'Créer un compte')
    - expect: Chaque page s'affiche correctement à chaque itération, sans état corrompu, sans doublons de messages d'erreur ni ralentissement/plantage de l'application
