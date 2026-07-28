# Plan de test - Page Favoris (RiadFinder)

## Application Overview

Ce plan couvre exclusivement l'onglet "Favoris" (MainTabNavigator) de l'application web RiadFinder (http://localhost:8081). L'application n'hydrate pas la session depuis le localStorage au démarrage : chaque test DOIT rejouer la connexion via le helper `login(page)` défini dans `tests/helpers/auth.ts` (utilisé par `tests/seed.spec.ts`) plutôt que de réutiliser un `storageState`. Le helper : va sur BASE_URL, clique le bouton "Se connecter", attend le heading "Connexion", remplit `input[type="email"]` (lala123@gmail.com) et `input[type="password"]` (123456789), attend que le bouton "Se connecter" soit enabled, clique, puis attend que le texte "Casablanca" soit visible (preuve de connexion, écran Recherche).

Parcours vers l'onglet Favoris : une fois connecté (écran Recherche affiché), cliquer le lien du role "link" nommé "Favoris" dans la tablist du bas (`/Main/Favorites`). La page affiche alors un en-tête "Mes Favoris" + un compteur ("X riads favoris" au pluriel, "1 riad favori" au singulier, absent quand la liste est vide), suivi de cartes (`data-testid="card"`, filtrer par `hasText: 'DH/nuit'` pour ne garder que les vraies cartes de riad et exclure les autres écrans de la tablist montés en arrière-plan par React Navigation) affichant nom, ville/quartier, prix ("XXXDH/nuit"), note ("X.X (N avis)"), équipements (chips, ex. "Wifi", "+3") et un cœur plein (`data-testid="icon-button"`, glyphe rempli 󰋑) cliquable pour retirer le favori.

Compte de test observé au premier login : 3 favoris pré-existants (Riad Yasmine Palace - Marrakech - 150DH/nuit - 4.8 (127 avis); Riad Atlas Authentique - Fès - 120DH/nuit - 4.5 (89 avis); Riad Océan Bleu - Essaouira - 200DH/nuit - 4.9 (156 avis)), dans cet ordre. Comme la page de recherche n'affiche aucune carte par défaut, pour ajouter un nouveau favori il faut : aller sur l'onglet Recherche, cliquer une chip de ville (ex. "Casablanca" ou "Marrakech"), cliquer le bouton "Rechercher", puis cliquer le cœur (contour, glyphe 󰋕) sur la carte résultat pour la faire basculer en favori ; revenir ensuite sur l'onglet Favoris pour vérifier son apparition.

Anomalie CONFIRMÉE et reproduite deux fois pendant l'exploration : le cœur affiché sur une carte de l'onglet Recherche NE SE MET PAS À JOUR pour refléter l'état réel de favori. Exemple observé : après avoir re-favorité "Riad Océan Bleu" depuis l'onglet Recherche (le cœur passe bien en état `[active]` au clic), puis vérifié sa présence dans l'onglet Favoris (cœur plein, bien dans la liste), le retour sur l'onglet Recherche montre toujours le cœur en contour (glyphe 󰋕, non favori) sur la même carte alors qu'elle est bel et bien dans les favoris. La donnée de favori elle-même est correcte (l'onglet Favoris reflète toujours le bon état), mais l'icône affichée côté Recherche reste désynchronisée, y compris après changement d'onglet. C'est un défaut UI/état à isoler dans un scénario dédié plutôt qu'à considérer comme un flake.

Toutes les actions d'ajout/retrait effectuées pendant l'exploration ont été annulées à la fin : l'état des favoris a été restauré exactement (3 favoris, même ordre, mêmes libellés) tel qu'observé au premier chargement de l'onglet Favoris.

## Test Scenarios

### 1. Favoris

**Seed:** `tests/seed.spec.ts`

#### 1.1. Affichage de la liste des favoris existants

**File:** `tests/connecte/favoris.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)` de `tests/helpers/auth.ts` (rejoue tout le parcours de connexion, ne pas utiliser storageState).
    - expect: L'utilisateur est connecté, l'écran Recherche est affiché avec le texte 'Casablanca' visible.
  2. Depuis l'écran Recherche, cliquer le lien 'Favoris' (role link) dans la tablist du bas pour naviguer vers `/Main/Favorites`.
    - expect: L'URL/route affichée correspond à l'onglet Favoris (heading 'Favoris'), l'onglet 'Favoris' est marqué actif dans la tablist.
  3. Lire l'en-tête de la page : le titre 'Mes Favoris' et le compteur de favoris.
    - expect: Le titre 'Mes Favoris' est visible.
    - expect: Le compteur affiche 'N riads favoris' avec N égal au nombre de cartes réellement affichées (si N>1) ou 'N riad favori' au singulier (si N=1).
  4. Lister les cartes de riad affichées : `page.getByTestId('card').filter({ hasText: 'DH/nuit' })`.
    - expect: Au moins une carte de favori est visible (avec les données de seed : 3 favoris pré-existants attendus au premier accès : Riad Yasmine Palace, Riad Atlas Authentique, Riad Océan Bleu).
  5. Sur chaque carte, vérifier la présence du nom du riad, de la ville/quartier, du prix au format 'XXXDH/nuit', de la note au format 'X.X (N avis)', d'au moins un chip d'équipement (ex. Wifi), et d'un bouton cœur (`data-testid='icon-button'`) affichant un cœur PLEIN (glyphe rempli, indiquant l'état favori).
    - expect: Chaque champ attendu (nom, ville, prix, note, équipements, cœur plein) est présent et lisible sur la carte.
  6. Vérifier qu'aucun clic n'a été effectué sur le corps des cartes (uniquement lecture) pour respecter le périmètre interdisant l'ouverture du détail d'un riad.
    - expect: Le test reste sur l'onglet Favoris pendant toute son exécution, aucune navigation vers RiadDetail ne se produit.

#### 1.2. État vide de l'onglet Favoris (aucun favori)

**File:** `tests/connecte/favoris.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)` de `tests/helpers/auth.ts`, puis naviguer vers l'onglet Favoris via le lien 'Favoris' de la tablist.
    - expect: L'onglet Favoris est affiché avec la liste initiale de favoris (ex. 3 riads).
  2. Mémoriser précisément l'état initial des favoris avant modification : nombre de cartes, noms des riads et leur ordre (ex. via `page.getByTestId('card').filter({ hasText: 'DH/nuit' })` -> extraire les noms).
    - expect: L'état initial est capturé pour permettre une restauration exacte en fin de test.
  3. Retirer TOUS les favoris un par un en cliquant le bouton cœur (`data-testid='icon-button'`) de la première carte restante, en ré-interrogeant la liste de cartes après chaque clic (le nombre de cartes diminue de 1 à chaque clic).
    - expect: Après chaque clic, la carte correspondante disparaît immédiatement de la liste et le compteur décrémente (passage au singulier 'X riad favori' quand il ne reste qu'1 favori).
  4. Une fois la dernière carte retirée, observer l'état de la page.
    - expect: Le titre/compteur 'X riads favoris' disparaît.
    - expect: Un message d'état vide est affiché, par exemple le texte 'Aucun favori' et la phrase d'aide 'Vous n'avez pas encore ajouté de riads à vos favoris. Découvrez nos magnifiques riads !'.
    - expect: Une icône de cœur en contour (non rempli, désactivée) est affichée au-dessus du message.
  5. Restaurer l'état initial : pour chaque riad initialement favori, aller sur l'onglet Recherche, sélectionner la chip de la ville correspondante (ex. Marrakech pour Riad Yasmine Palace, Fès pour Riad Atlas Authentique, Essaouira pour Riad Océan Bleu), cliquer 'Rechercher', puis cliquer le cœur en contour de la carte résultat pour la refavoriser ; répéter pour chaque riad retiré.
    - expect: Chaque riad refavorité redevient visible côté Favoris.
  6. Revenir sur l'onglet Favoris et comparer avec l'état initial mémorisé (mêmes riads présents).
    - expect: L'onglet Favoris affiche à nouveau le même nombre de favoris qu'au départ, avec les mêmes riads (l'ordre peut être revérifié mais n'est pas garanti par l'application ; le test doit au minimum vérifier que l'ensemble des riads correspond à l'état initial).

#### 1.3. Ajouter un favori depuis la recherche et vérifier son apparition dans l'onglet Favoris

**File:** `tests/connecte/favoris.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)` de `tests/helpers/auth.ts`. Rester sur l'écran Recherche affiché après connexion (ne pas encore aller sur Favoris).
    - expect: L'écran Recherche est affiché avec les chips de ville (Agadir, Casablanca, Chefchaouen, Essaouira, Fès, Marrakech) et le champ `data-testid='search-bar'`.
  2. Aller d'abord sur l'onglet Favoris pour relever la liste initiale de favoris (noms des riads déjà favoris), puis revenir sur l'onglet Recherche.
    - expect: La liste initiale de favoris est connue avant toute modification (ex. 3 riads dans le jeu de données de seed).
  3. Sur l'onglet Recherche, cliquer la chip de ville 'Casablanca', puis cliquer le bouton 'Rechercher'.
    - expect: Un texte de type 'N riad(s) trouvé(s) à Casablanca' apparaît avec au moins une carte de résultat (`data-testid='card'` filtrée par `hasText: 'DH/nuit'`).
  4. Identifier une carte de résultat dont le cœur (`data-testid='icon-button'`) affiche l'état NON favori (glyphe contour, 󰋕) et noter le nom exact du riad affiché sur la carte.
    - expect: Une carte candidate au like est trouvée et son nom est mémorisé pour vérification ultérieure.
  5. Cliquer le bouton cœur de cette carte pour l'ajouter aux favoris.
    - expect: Le bouton passe dans un état actif/pressé (attribut `aria-pressed`/état 'active').
  6. Naviguer vers l'onglet Favoris via le lien 'Favoris' de la tablist du bas.
    - expect: Le riad tout juste liké apparaît désormais dans la liste des favoris, avec un cœur plein, le compteur 'X riads favoris' ayant augmenté de 1 par rapport à l'état initial noté à l'étape 2.
  7. Nettoyage (retour à l'état initial) : sur l'onglet Favoris, cliquer le cœur de la carte du riad ajouté pendant ce test pour le retirer à nouveau.
    - expect: Le riad ajouté disparaît de la liste, le compteur revient au nombre initial constaté à l'étape 2, et la liste finale correspond à l'état de départ.

#### 1.4. Retirer un favori depuis l'onglet Favoris et vérifier sa disparition

**File:** `tests/connecte/favoris.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)` de `tests/helpers/auth.ts`, puis naviguer vers l'onglet Favoris via le lien 'Favoris' de la tablist.
    - expect: La liste initiale de favoris est affichée (ex. 3 cartes : Riad Yasmine Palace, Riad Atlas Authentique, Riad Océan Bleu) avec le compteur correspondant.
  2. Relever le nom du riad affiché sur la première carte (`data-testid='card'` filtrée par `hasText: 'DH/nuit'`, `.first()`) ainsi que le nombre total de cartes avant l'action.
    - expect: Le nom du riad ciblé et le nombre initial de favoris sont mémorisés.
  3. Cliquer le bouton cœur (`data-testid='icon-button'`) de cette première carte.
    - expect: La carte disparaît immédiatement de la liste (pas de confirmation/dialog requis, l'action est instantanée).
  4. Vérifier le nombre de cartes restantes et le texte du compteur.
    - expect: Le nombre de cartes affichées est décrémenté de 1 par rapport à l'état initial.
    - expect: Le compteur affiche le nouveau total ('X riads favoris' ou 'X riad favori' au singulier si X=1), et ne mentionne plus le riad retiré.
    - expect: Le riad retiré n'apparaît plus nulle part dans la liste des favoris (`page.getByTestId('card').filter({ hasText: <nomDuRiadRetiré> })` doit avoir un compte de 0 parmi les cartes de favoris).
  5. Restauration : aller sur l'onglet Recherche, sélectionner la chip de ville correspondant au riad retiré, cliquer 'Rechercher', puis cliquer le cœur en contour sur la carte de ce riad pour le refavoriser.
    - expect: Le cœur passe en état actif au clic.
  6. Revenir sur l'onglet Favoris et vérifier que le riad retiré est de nouveau présent.
    - expect: Le nombre total de favoris et la présence du riad correspondent exactement à l'état initial relevé en début de scénario.

#### 1.5. Cohérence de l'état du cœur entre l'onglet Recherche et l'onglet Favoris (détection d'anomalie de désynchronisation)

**File:** `tests/connecte/favoris.spec.ts`

**Steps:**
  1. Préambule (rappel) : se connecter avec `login(page)` de `tests/helpers/auth.ts`. Sur l'écran Recherche, cliquer la chip 'Marrakech' puis 'Rechercher' pour faire apparaître la carte 'Riad Yasmine Palace' (favori présent par défaut dans le jeu de données de seed).
    - expect: La carte 'Riad Yasmine Palace' est visible avec un cœur PLEIN (glyphe rempli), cohérent avec le fait qu'il s'agit déjà d'un favori.
  2. Cliquer le cœur de cette carte pour retirer le favori (bascule 1) directement depuis l'onglet Recherche.
    - expect: Le bouton change d'état (perd l'état actif/pressé).
  3. Sans recharger la page, naviguer vers l'onglet Favoris.
    - expect: 'Riad Yasmine Palace' n'apparaît plus dans la liste des favoris (retrait bien répercuté depuis l'action faite sur l'écran Recherche).
  4. Revenir sur l'onglet Recherche (les résultats de recherche Marrakech doivent toujours être affichés, l'écran étant conservé en mémoire par la navigation par onglets) et cliquer à nouveau le cœur (désormais en contour) de la carte 'Riad Yasmine Palace' pour le refavoriser (bascule 2).
    - expect: Le bouton passe dans un état actif au clic. CONSTAT D'ANOMALIE ATTENDU : documenter si le glyphe du cœur affiché reste en contour (non rempli) au lieu de passer immédiatement à l'état plein, malgré le clic.
  5. Naviguer vers l'onglet Favoris pour vérifier l'état réel des données.
    - expect: 'Riad Yasmine Palace' est bien présent dans la liste des favoris avec un cœur plein (la donnée de favori est correcte côté Favoris).
  6. Revenir sur l'onglet Recherche (toujours sans relancer de recherche) et observer à nouveau le cœur de la carte 'Riad Yasmine Palace'.
    - expect: SIGNALER COMME ANOMALIE si le cœur affiché sur l'écran Recherche reste en contour (non favori) alors que le riad est bien dans les favoris : ceci constitue une désynchronisation confirmée entre l'état visuel de l'écran Recherche et l'état réel des favoris, reproduite pendant l'exploration manuelle de cette page.
  7. Aucune action supplémentaire n'est requise pour la restauration : à l'issue de ce scénario, 'Riad Yasmine Palace' doit être de nouveau favori (comme au départ), ce qui a déjà été vérifié via l'onglet Favoris à l'étape précédente.
    - expect: L'état final des favoris (Riad Yasmine Palace présent) correspond à l'état initial du compte de test.
