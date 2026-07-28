# RiadFinder - Page de recherche (connecté)

## Application Overview

Ce plan couvre exclusivement l'écran de recherche de riads de RiadFinder (page affichée juste après connexion, contenant le texte « Casablanca » sous forme de chip de ville et une barre de recherche). L'application ne restaure pas la session via storageState (voir tests/seed.spec.ts et tests/helpers/auth.ts) : chaque test DOIT donc rejouer le parcours de connexion complet via la fonction `login(page)` exportée par `tests/helpers/auth.ts`, idéalement dans un `test.beforeEach`. Aucun scénario de ce plan ne doit cliquer sur une carte de riad pour ouvrir le détail, ni naviguer vers Réservations, Favoris (onglet), Messages ou Profil.

Éléments identifiés sur la page :
- Titre de section « Où souhaitez-vous aller ? » avec un champ de recherche `data-testid="search-bar"` (placeholder « Rechercher une ville... », icône loupe désactivée, bouton clear `data-testid="search-bar-clear-icon"`).
- 6 chips de ville : Agadir, Casablanca, Chefchaouen, Essaouira, Fès, Marrakech. Un seul chip peut être « sélectionné » à la fois (comportement radio) ; cliquer un chip remplit le champ de recherche avec le nom de la ville et affiche une icône de coche sur le chip actif.
- Section « Filtres » repliable (chevron) contenant : un stepper « Nombre de personnes » (boutons -/+, valeur initiale 1), un filtre « Prix par nuit (DH) » avec affichage Min/Max et 3 raccourcis (« < 150 DH », « 150-300 DH », « > 300 DH »), et un bloc « Équipements » avec 5 chips (Piscine, Spa, Restaurant, Wifi, Parking).
- Un bouton « Rechercher » qui déclenche la recherche/le rafraîchissement de la liste de résultats.
- Une liste de résultats affichée uniquement après une recherche, précédée d'un en-tête « X riad(s) trouvé(s) [à <terme>] ». Chaque carte (`data-testid="card"`) affiche : une image, une icône cœur favori (`data-testid="icon-button"`, cliquable, état réversible côté UI), un badge prix (« XXXDH/nuit »), le nom du riad, la ville/quartier, la note (« X.X (N avis) ») et jusqu'à 3 équipements + un badge « +N ».
- En l'absence de résultat : message « Aucun riad ne correspond à vos critères » / « Essayez de modifier vos filtres ou de chercher dans une autre ville ».
- Jeu de données observé : 6 riads au total, un par ville (Riad Dar Casablanca 180DH, Riad Yasmine Palace / Marrakech 150DH, Riad Chefchaouen Bleu 90DH, Riad Agadir Moderne 140DH, Riad Atlas Authentique / Fès 120DH, Riad Océan Bleu / Essaouira 200DH).

Anomalies constatées pendant l'exploration (à documenter/vérifier dans les tests, sans bloquer sur un comportement "idéal" non spécifié) :
1. Au premier affichage après connexion, aucune carte de riad n'est listée tant qu'aucune recherche n'a été lancée (pas de listing par défaut).
2. Cliquer sur un chip de ville met à jour l'en-tête « X riad(s) trouvé(s) à <ville> » immédiatement, mais la liste de cartes affichée en dessous reste celle de la recherche précédente tant que le bouton « Rechercher » n'est pas recliqué : en-tête et liste peuvent afficher des villes différentes pendant un court instant.
3. Cliquer sur le chip de ville déjà sélectionné ne le désélectionne pas (comportement radio à sens unique, pas de retour à « aucune ville »).
4. Vider le champ de recherche via le bouton clear ne réinitialise ni la sélection du chip ville, ni l'en-tête, ni la liste de résultats : il faut recliquer sur « Rechercher » pour rafraîchir, et l'en-tête peut alors conserver le libellé de l'ancien terme recherché (ex. « 0 riad trouvé à <ancien terme> ») alors que le champ affiché est vide.
5. Le champ de recherche libre (texte tapé manuellement, sans sélectionner de chip) ne filtre pas réellement les résultats : saisir un terme absurde puis lancer la recherche renvoie l'intégralité des 6 riads au lieu d'un état « aucun résultat ».
6. Le raccourci de prix « < 150 DH » (strictement inférieur, d'après le libellé) inclut en réalité les riads à exactement 150DH/nuit (comportement observé : <=150 DH plutôt que <150 DH).
7. Les chips « Équipements » (ex. Piscine) n'ont aucun effet observé sur les résultats retournés après clic sur « Rechercher » : un riad ne possédant pas l'équipement sélectionné reste affiché.

Ces anomalies sont volontairement intégrées comme scénarios de test « constat du comportement actuel » ; si le comportement attendu diffère de la spec produit, ces tests serviront de base de discussion avec l'équipe de développement.

## Test Scenarios

### 1. Affichage initial

**Seed:** `tests/seed.spec.ts`

#### 1.1. Affichage initial de la page de recherche après connexion

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule (rappel) : appeler `login(page)` importé de `tests/helpers/auth.ts` en tout début de test (ou dans un `test.beforeEach`) pour rejouer le parcours de connexion complet ; la session n'est pas restaurée via storageState.
    - expect: Le texte 'Casablanca' est visible (chip de ville) et l'application est sur l'écran de recherche connecté
  2. Observer l'état de la page sans effectuer aucune action supplémentaire
    - expect: Le titre de section 'Où souhaitez-vous aller ?' est visible
    - expect: Le champ `data-testid="search-bar"` est vide et affiche le placeholder 'Rechercher une ville...'
    - expect: Les 6 chips de ville sont visibles : Agadir, Casablanca, Chefchaouen, Essaouira, Fès, Marrakech, et aucun n'est marqué comme sélectionné (pas d'icône de coche)
    - expect: La section 'Filtres' est visible et repliée par défaut (chevron vers le bas)
    - expect: Le bouton 'Rechercher' est visible et cliquable
    - expect: Aucune carte de riad ni en-tête 'X riad(s) trouvé(s)' n'est affiché avant toute recherche (voir anomalie 1 du plan)

### 2. Recherche par ville (chips)

**Seed:** `tests/seed.spec.ts`

#### 2.1. Sélection d'un chip ville puis recherche affiche le riad correspondant

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts` pour arriver sur l'écran de recherche connecté ('Casablanca' visible).
    - expect: Écran de recherche connecté visible
  2. Cliquer sur le chip de ville 'Casablanca'
    - expect: Le champ de recherche se remplit automatiquement avec le texte 'Casablanca'
    - expect: Le chip 'Casablanca' affiche une icône de coche indiquant qu'il est sélectionné
  3. Cliquer sur le bouton 'Rechercher'
    - expect: Un en-tête '1 riad trouvé à Casablanca' apparaît
    - expect: Une carte est affichée avec le nom 'Riad Dar Casablanca', la localisation 'Casablanca, Centre-ville', une note '4.4 (67 avis)', un badge prix '180DH/nuit' et des équipements (Wifi, Climatisation, Restaurant, +2)

#### 2.2. Changer de ville désélectionne l'ancienne (comportement radio) et peut désynchroniser l'en-tête et la liste

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible ('Casablanca' affiché)
  2. Cliquer sur le chip 'Casablanca' puis sur 'Rechercher'
    - expect: En-tête '1 riad trouvé à Casablanca' et carte 'Riad Dar Casablanca' affichés
  3. Cliquer sur le chip 'Marrakech' (sans encore cliquer sur 'Rechercher')
    - expect: Le chip 'Casablanca' perd son icône de coche (n'est plus sélectionné)
    - expect: Le chip 'Marrakech' affiche désormais l'icône de coche (sélectionné)
    - expect: Le champ de recherche est remplacé par le texte 'Marrakech'
    - expect: L'en-tête se met à jour immédiatement en '1 riad trouvé à Marrakech' ALORS QUE la carte affichée en dessous reste 'Riad Dar Casablanca' (anomalie 2 du plan : désynchronisation temporaire en-tête/liste tant que 'Rechercher' n'a pas été recliqué)
  4. Cliquer sur le bouton 'Rechercher'
    - expect: La carte affichée devient 'Riad Yasmine Palace', localisation 'Marrakech, Médina', note '4.8 (124 avis)', prix '150DH/nuit', équipements (Wifi, Piscine, Spa, +4)
    - expect: L'en-tête et la liste sont maintenant cohérents : '1 riad trouvé à Marrakech'

#### 2.3. Cliquer sur un chip de ville déjà sélectionné ne le désélectionne pas

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Cliquer sur le chip 'Casablanca'
    - expect: Le chip 'Casablanca' est sélectionné (icône de coche visible), champ rempli avec 'Casablanca'
  3. Cliquer une seconde fois sur le chip 'Casablanca' (déjà actif)
    - expect: Le chip 'Casablanca' reste sélectionné (icône de coche toujours présente) : il n'existe pas de mécanisme via les chips pour revenir à l'état 'aucune ville sélectionnée' (anomalie 3 du plan)
    - expect: Le champ de recherche affiche toujours 'Casablanca'

### 3. Recherche en texte libre

**Seed:** `tests/seed.spec.ts`

#### 3.1. Saisie manuelle du nom d'une ville existante puis recherche via Entrée

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible, aucun chip sélectionné
  2. Cliquer dans le champ `data-testid="search-bar"` et taper 'Marrakech' (sans cliquer sur le chip correspondant), puis appuyer sur Entrée
    - expect: La recherche est déclenchée (le clavier soumet le formulaire)
  3. Observer la liste de résultats obtenue
    - expect: Documenter le comportement observé : si le texte libre filtre correctement, seul 'Riad Yasmine Palace' (Marrakech) doit apparaître ; si l'anomalie 5 du plan est reproduite, les 6 riads apparaissent malgré la saisie de 'Marrakech' -- le test doit consigner clairement lequel des deux comportements est observé plutôt que de supposer un filtrage correct

#### 3.2. Recherche avec un terme absurde renvoie tous les riads au lieu d'aucun résultat filtré (anomalie)

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible, champ de recherche vide, aucun chip sélectionné
  2. Saisir le terme absurde 'Xylophonia9999' dans `data-testid="search-bar"` puis cliquer sur le bouton 'Rechercher'
    - expect: Un en-tête indiquant '6 riads trouvés' (avec ou sans la mention du terme saisi selon le mode de soumission) est affiché
    - expect: Les 6 cartes (une par ville : Agadir, Casablanca, Chefchaouen, Essaouira, Fès, Marrakech) sont listées, alors qu'aucune ne correspond au terme 'Xylophonia9999' : ceci confirme l'anomalie 5 du plan (le champ de recherche libre ne filtre pas réellement les résultats)

#### 3.3. Effacer le champ de recherche (bouton clear) ne réinitialise pas immédiatement les résultats affichés

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Cliquer sur le chip 'Casablanca' puis sur 'Rechercher'
    - expect: En-tête '1 riad trouvé à Casablanca' et carte 'Riad Dar Casablanca' affichés
  3. Cliquer sur le bouton clear (icône X, `data-testid="search-bar-clear-icon"`) de la barre de recherche
    - expect: Le champ de recherche redevient vide (placeholder visible)
    - expect: Le chip 'Casablanca' reste marqué comme sélectionné (icône de coche toujours visible)
    - expect: L'en-tête '1 riad trouvé à Casablanca' et la carte 'Riad Dar Casablanca' restent affichés inchangés tant que 'Rechercher' n'a pas été recliqué (anomalie 4 du plan)

### 4. Cas aucun résultat

**Seed:** `tests/seed.spec.ts`

#### 4.1. Obtenir l'état 'Aucun riad ne correspond à vos critères'

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Saisir un terme absurde (ex. 'Xylophonia9999') dans la barre de recherche et cliquer sur 'Rechercher'
    - expect: Une liste de riads est affichée (voir anomalie 5 : possiblement tous les riads plutôt qu'aucun)
  3. Cliquer sur le bouton clear (X) pour vider entièrement le champ de recherche, puis cliquer de nouveau sur 'Rechercher' sans sélectionner de chip ville
    - expect: Un en-tête '0 riad trouvé' est affiché (il peut mentionner de façon résiduelle l'ancien terme recherché, ex. '0 riad trouvé à Xylophonia9999', voir anomalie 4)
    - expect: Le message 'Aucun riad ne correspond à vos critères' est visible
    - expect: Le sous-texte 'Essayez de modifier vos filtres ou de chercher dans une autre ville' est visible
    - expect: Aucune carte de riad n'est affichée

### 5. Filtres

**Seed:** `tests/seed.spec.ts`

#### 5.1. Filtre Nombre de personnes : incrémenter et décrémenter avec le stepper

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Cliquer sur le chevron 'Filtres' pour déplier la section
    - expect: La section 'Nombre de personnes' est visible avec la valeur initiale '1', un bouton '-' et un bouton '+'
  3. Cliquer 2 fois sur le bouton '+' du stepper 'Nombre de personnes'
    - expect: La valeur affichée passe à '3'
  4. Cliquer 1 fois sur le bouton '-' du stepper
    - expect: La valeur affichée revient à '2'
  5. Cliquer sur le bouton '-' de façon répétée jusqu'à tenter de descendre en dessous de 1 (ex. 3 clics supplémentaires)
    - expect: La valeur ne descend pas en dessous d'un minimum cohérent (par exemple reste bloquée à '1'), sans erreur affichée à l'écran

#### 5.2. Filtre Prix par nuit : sélectionner '< 150 DH' et vérifier le comportement (inclusif à 150 DH)

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Déplier 'Filtres' puis cliquer sur le raccourci de prix '< 150 DH'
    - expect: Le raccourci '< 150 DH' apparaît sélectionné
    - expect: L'affichage 'Max: 1000 DH' est remplacé par 'Max: 150 DH' (le 'Min: 0 DH' reste inchangé)
  3. Replier les filtres puis cliquer sur 'Rechercher' (sans sélectionner de ville)
    - expect: Un en-tête '4 riads trouvés' est affiché
    - expect: Les cartes affichées incluent 'Riad Chefchaouen Bleu' (90DH/nuit), 'Riad Agadir Moderne' (140DH/nuit), 'Riad Atlas Authentique' (120DH/nuit) ET 'Riad Yasmine Palace' (150DH/nuit)
    - expect: Documenter l'anomalie 6 du plan : bien que le libellé du filtre soit '< 150 DH' (strictement inférieur), le riad à exactement 150DH/nuit est inclus dans les résultats

#### 5.3. Filtre Équipements : sélectionner 'Piscine' et constater l'absence d'effet sur les résultats (anomalie)

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Cliquer sur 'Rechercher' sans filtre pour obtenir une baseline (attendre l'en-tête '6 riads trouvés')
    - expect: 6 cartes de riads sont affichées (une par ville)
  3. Déplier 'Filtres', cliquer sur le chip équipement 'Piscine' pour le sélectionner (icône de coche visible), replier les filtres, puis cliquer de nouveau sur 'Rechercher'
    - expect: Comparer le nombre et la liste de riads affichés avant/après sélection du filtre 'Piscine'
    - expect: Documenter l'anomalie 7 du plan si le nombre de résultats et la liste des riads restent identiques à la baseline (notamment si 'Riad Chefchaouen Bleu', qui ne liste pas l'équipement Piscine parmi ses badges visibles, reste présent dans les résultats)

### 6. Cartes de résultats

**Seed:** `tests/seed.spec.ts`

#### 6.1. Contenu affiché sur une carte de résultat

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Cliquer sur le chip 'Casablanca' puis sur 'Rechercher'
    - expect: En-tête '1 riad trouvé à Casablanca' affiché
  3. Inspecter la carte affichée (`data-testid="card"`) SANS cliquer dessus pour ouvrir le détail
    - expect: Une image (placeholder) est visible en haut de la carte
    - expect: Une icône cœur favori (`data-testid="icon-button"`) est visible en haut à droite de l'image
    - expect: Un badge prix '180DH/nuit' est visible en bas à droite de l'image
    - expect: Le nom 'Riad Dar Casablanca' est affiché sous l'image
    - expect: La localisation 'Casablanca, Centre-ville' est affichée avec une icône de lieu
    - expect: La note '4.4 (67 avis)' est affichée avec une icône d'étoile
    - expect: Jusqu'à 3 badges d'équipements sont affichés (Wifi, Climatisation, Restaurant) suivis d'un badge '+2' pour les équipements restants

#### 6.2. Basculer l'icône favori sur une carte de résultat (réversible, sans navigation)

**File:** `tests/connecte/recherche.spec.ts`

**Steps:**
  1. Préambule : `login(page)` depuis `tests/helpers/auth.ts`.
    - expect: Écran de recherche connecté visible
  2. Cliquer sur le chip 'Casablanca' puis sur 'Rechercher' pour afficher la carte 'Riad Dar Casablanca'
    - expect: La carte 'Riad Dar Casablanca' est affichée avec son icône cœur (`data-testid="icon-button"`) dans son état initial (non activé)
  3. Cliquer précisément sur l'icône cœur de la carte (et non sur le reste de la carte, pour ne pas déclencher l'ouverture du détail)
    - expect: L'URL/l'écran reste la page de recherche (aucune navigation vers un écran de détail de riad)
    - expect: L'icône cœur passe dans un état visuellement différent indiquant qu'elle est activée/pressée (ex. fond assombri ou style 'actif')
  4. Cliquer une seconde fois sur la même icône cœur pour revenir à l'état initial (réversibilité obligatoire)
    - expect: L'icône cœur revient à son état initial (non activé)
    - expect: La page reste sur l'écran de recherche
