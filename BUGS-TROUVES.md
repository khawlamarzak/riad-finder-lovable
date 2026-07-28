# Bugs trouvés par les agents Playwright

## Bug 1 — "Explorer sans compte" ne fonctionne pas
- Le bouton "Explorer sans compte" pointe vers un écran Search 
  non enregistré → erreur console, aucune navigation.
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 2 — "Mot de passe oublié" non implémenté
- Le lien "Mot de passe oublié ?" pointe vers ForgotPassword, 
  qui n'est pas implémenté.
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 3 — F5 déconnecte l'utilisateur
- Un simple rafraîchissement de page (F5) déconnecte l'utilisateur.
- Cause probable : la session n'est pas réhydratée au démarrage 
  (Redux ne relit pas le token).
- Statut : à corriger via Boucle 3 (Lovable)

---

# Page de recherche de riads (écran connecté)

Bugs détectés lors de l'exploration de la page de recherche
(`specs/riadfinder-recherche.plan.md`). Chacun est surveillé par un
test marqué `test.fail()` dans `tests/connecte/recherche.spec.ts` :
le test assertionne le comportement ATTENDU (correct) et échoue tant
que le bug existe. Le jour où le bug est corrigé, le test passera et
Playwright signalera « expected to fail but passed » — c'est le signal
pour retirer le `test.fail()`. Reproduits à l'identique sur chromium,
firefox et webkit.

## Bug 4 — Aucun listing de riads par défaut
- Au premier affichage après connexion, aucune carte de riad n'est
  listée tant qu'aucune recherche n'a été lancée.
- Attendu : afficher les riads par défaut.
- Test : `au chargement, des riads sont listés par défaut`
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 5 — Désynchronisation en-tête / liste des résultats
- Cliquer un chip de ville met à jour l'en-tête « X riad(s) trouvé(s)
  à <ville> » immédiatement, mais la liste de cartes reste celle de la
  recherche précédente tant que « Rechercher » n'est pas recliqué.
- Attendu : en-tête et liste toujours cohérents.
- Test : `sélectionner une ville synchronise immédiatement l'en-tête et la liste`
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 6 — Impossible de désélectionner un chip de ville
- Recliquer sur le chip de ville déjà sélectionné ne le désélectionne
  pas (comportement radio à sens unique, pas de retour à « aucune ville »).
- Attendu : recliquer le chip actif le désélectionne et vide le champ.
- Test : `recliquer sur le chip ville déjà sélectionné le désélectionne`
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 7 — Le bouton clear ne réinitialise pas les résultats
- Vider le champ via le bouton clear (X) ne réinitialise ni la sélection
  de ville, ni l'en-tête, ni la liste de résultats affichée.
- Attendu : clear vide le champ ET réinitialise les résultats.
- Test : `le bouton clear réinitialise la ville et les résultats`
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 8 — La recherche texte libre ne filtre pas
- Saisir un terme dans la barre de recherche ne filtre pas réellement :
  un terme absurde (« Xylophonia9999 ») renvoie les 6 riads au lieu
  d'aucun résultat ; taper le nom d'une ville ne restreint pas non plus
  la liste aux riads de cette ville.
- Attendu : filtrage effectif (terme sans correspondance → « Aucun riad
  ne correspond à vos critères » ; nom de ville → riads de cette ville).
- Tests : `une recherche texte sans correspondance n'affiche aucun résultat`
  et `une recherche texte du nom d'une ville filtre sur cette ville`
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 9 — Filtre de prix « < 150 DH » inclut 150 DH
- Le raccourci « < 150 DH » (strictement inférieur d'après le libellé)
  inclut en réalité les riads à exactement 150 DH (logique <= au lieu de <).
- Attendu : exclure les riads à 150 DH, ou corriger le libellé en « ≤ 150 DH ».
- Test : `le filtre '< 150 DH' exclut les riads à exactement 150 DH`
- Statut : à corriger via Boucle 3 (Lovable)

## Bug 10 — Filtre « Équipements » sans effet
- Sélectionner un équipement (ex. Piscine) puis relancer la recherche
  ne change pas les résultats : des riads sans l'équipement restent affichés.
- Attendu : la sélection d'un équipement restreint la liste aux riads
  qui le possèdent.
- Test : `le filtre équipement Piscine réduit la liste des résultats`
- Statut : à corriger via Boucle 3 (Lovable)

---

# Notes de suivi (favoris)

Confirmé dans le code source pendant la génération des tests : la
fonctionnalité favoris n'est pas réellement implémentée (stub cosmétique).

- Liker depuis la Recherche / le détail est un no-op : `SearchScreen.tsx`
  fait `onFavorite={() => console.log(...)}` (pas de Redux, pas d'API) ;
  `RiadDetailScreen` n'utilise qu'un `useState` local.
- La liste des favoris n'est pas persistée : `FavoritesScreen.tsx` recharge
  `mockRiads.slice(0, 3)` à chaque focus (`useFocusEffect`). Les 3 favoris
  affichés sont donc toujours les mêmes, quels que soient les ajouts/retraits.
- Conséquence : ajouter un favori depuis la Recherche ne le fait jamais
  apparaître dans l'onglet Favoris ; un retrait fait dans l'onglet Favoris
  est écrasé dès qu'on y revient. Le cœur des cartes de Recherche ne reflète
  pas non plus l'état favori (reste en contour).
- Surveillé par deux tests `test.fail()` dans `tests/connecte/favoris.spec.ts` :
  `ajouter un favori depuis la recherche le fait apparaître dans l'onglet Favoris`
  et `l'état du cœur sur la Recherche reflète l'état réel de favori`.
- Statut : à corriger via Boucle 3 (Lovable).