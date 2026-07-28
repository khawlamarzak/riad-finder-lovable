// spec: specs/riadfinder-recherche.plan.md
// seed: tests/seed.spec.ts
//
// La session n'est pas restaurée via storageState (voir tests/seed.spec.ts) :
// chaque test rejoue la connexion complète via login(page) dans un beforeEach.
//
// Note sur les locators :
// - Le bouton "Rechercher" ne peut PAS être ciblé par page.getByTestId('button') : en CI,
//   l'écran de connexion reste monté dans la pile React Navigation, et ses boutons ('Se
//   connecter', 'Continuer avec Google', 'Continuer avec Facebook') portent eux aussi
//   data-testid="button", ce qui rend getByTestId('button') ambigu (strict-mode violation,
//   résolu à 4 éléments en CI). On cible donc le bouton par son nom accessible unique
//   ('Rechercher') via page.getByRole('button', { name: 'Rechercher' }), qui reste unique
//   même avec l'écran de connexion resté monté.
// - Le chevron "Filtres" n'a pas de nom accessible (icône seule) : on cible le
//   parent du libellé texte "Filtres" puis l'unique bouton qu'il contient.
// - Le stepper "Nombre de personnes" fonctionne pareil : son conteneur (parent
//   du libellé) contient exactement 2 boutons (- en premier, + en dernier).
// - data-testid="card" est réutilisé par des conteneurs non-résultat (bloc
//   recherche, bloc filtres) : on isole les cartes de résultat via
//   .filter({ hasText: 'DH/nuit' }).
// - data-testid="icon-button" est réutilisé pour le cœur ET pour des icônes
//   désactivées (lieu, étoile) à l'intérieur d'une carte ; le cœur est le
//   premier icon-button de la carte, d'où l'usage de .first().

import { test, expect } from '@playwright/test';
import { login } from '../helpers/auth';

test.describe('Page de recherche (connecté)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  // ─────────────────────────── Tests normaux ───────────────────────────

  test("affiche l'état initial de la page de recherche", async ({ page }) => {
    // Observer l'état de la page sans effectuer aucune action supplémentaire
    await expect(page.getByText('Où souhaitez-vous aller ?')).toBeVisible();
    await expect(page.getByTestId('search-bar')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Agadir' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Casablanca' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Chefchaouen' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Essaouira' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Fès' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Marrakech' })).toBeVisible();
    await expect(page.getByText('Filtres')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rechercher' })).toBeVisible();
  });

  test('sélectionner une ville remplit le champ et coche le chip', async ({ page }) => {
    // Cliquer sur le chip de ville Casablanca
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await expect(page.getByTestId('search-bar')).toHaveValue('Casablanca');

    // Cliquer sur le bouton Rechercher
    await page.getByRole('button', { name: 'Rechercher' }).click();

    await expect(page.getByText('1 riad trouvé à Casablanca').first()).toBeVisible();
    const card = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(card.getByText('Riad Dar Casablanca')).toBeVisible();
    await expect(card.getByRole('button', { name: '180DH/nuit' })).toBeVisible();
    await expect(card.getByText('Casablanca, Centre-ville')).toBeVisible();
  });

  test('changer de ville désélectionne la précédente (radio)', async ({ page }) => {
    // Cliquer sur le chip Casablanca puis sur Rechercher
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page.getByText('Riad Dar Casablanca')).toBeVisible();

    // Cliquer sur le chip Marrakech, puis recliquer sur Rechercher
    await page.getByRole('button', { name: 'Marrakech' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();

    await expect(page.getByText('1 riad trouvé à Marrakech').first()).toBeVisible();
    await expect(page.getByText('Riad Yasmine Palace')).toBeVisible();
    await expect(page.getByText('Riad Dar Casablanca')).toHaveCount(0);
  });

  test('le stepper Nombre de personnes incrémente, décrémente et ne descend pas sous 1', async ({ page }) => {
    // Déplier la section Filtres
    const filtresToggle = page.getByText('Filtres', { exact: true }).locator('..').getByRole('button');
    await filtresToggle.click();

    const stepperContainer = page.getByText('Nombre de personnes', { exact: true }).locator('..');
    const decrementButton = stepperContainer.getByRole('button').first();
    const incrementButton = stepperContainer.getByRole('button').last();
    await expect(page.getByText('1', { exact: true })).toBeVisible();

    // Cliquer 2 fois sur le bouton + du stepper
    await incrementButton.click();
    await incrementButton.click();
    await expect(page.getByText('3', { exact: true })).toBeVisible();

    // Cliquer 1 fois sur le bouton - du stepper
    await decrementButton.click();
    await expect(page.getByText('2', { exact: true })).toBeVisible();

    // Cliquer sur le bouton - de façon répétée pour tenter de descendre sous 1
    await decrementButton.click();
    await decrementButton.click();
    await decrementButton.click();
    await expect(page.getByText('1', { exact: true })).toBeVisible();
  });

  test('une carte de résultat affiche nom, ville, prix, note et équipements', async ({ page }) => {
    // Cliquer sur le chip Casablanca puis sur Rechercher
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page.getByText('1 riad trouvé à Casablanca').first()).toBeVisible();

    // Inspecter la carte affichée sans cliquer dessus
    const card = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(card).toHaveCount(1);
    await expect(card.locator('img')).toBeVisible();
    await expect(card.getByTestId('icon-button').first()).toBeVisible();
    await expect(card.getByRole('button', { name: '180DH/nuit' })).toBeVisible();
    await expect(card.getByText('Riad Dar Casablanca')).toBeVisible();
    await expect(card.getByText('Casablanca, Centre-ville')).toBeVisible();
    await expect(card.getByText('4.4 (67 avis)')).toBeVisible();
    await expect(card.getByRole('button', { name: 'Wifi' })).toBeVisible();
  });

  test('le cœur favori d\'une carte se bascule et revient à l\'état initial sans navigation', async ({ page }) => {
    // Cliquer sur le chip Casablanca puis sur Rechercher
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page.getByText('1 riad trouvé à Casablanca').first()).toBeVisible();

    const card = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    const heart = card.getByTestId('icon-button').first();

    // Cliquer précisément sur l'icône cœur de la carte
    await heart.click();
    await expect(page.getByText('Où souhaitez-vous aller ?')).toBeVisible();

    // Cliquer une seconde fois sur l'icône cœur pour revenir à l'état initial
    await heart.click();
    await expect(page.getByText('Où souhaitez-vous aller ?')).toBeVisible();
  });

  // ─────────────────────── Tests test.fail() (bugs connus) ───────────────────────

  test('au chargement, des riads sont listés par défaut', async ({ page }) => {
    // BUG connu (anomalie 1 du plan) : aucune carte n'est listée par défaut après
    // connexion tant qu'aucune recherche n'a été lancée. Test écrit pour le
    // comportement ATTENDU (un listing par défaut) ; passera quand le bug sera corrigé.
    test.fail();

    // Après login, sans lancer de recherche : au moins une carte est visible
    const resultCard = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(resultCard.first()).toBeVisible();
  });

  test("sélectionner une ville synchronise immédiatement l'en-tête et la liste", async ({ page }) => {
    // BUG connu (anomalie 2 du plan) : cliquer sur un nouveau chip de ville met à
    // jour l'en-tête immédiatement mais la liste de cartes reste celle de la
    // recherche précédente tant que 'Rechercher' n'est pas recliqué. Test écrit
    // pour le comportement ATTENDU (synchronisation immédiate) ; passera quand
    // le bug sera corrigé.
    test.fail();

    // Cliquer sur le chip Casablanca puis sur Rechercher
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page.getByText('Riad Dar Casablanca')).toBeVisible();

    // Cliquer sur le chip Marrakech SANS recliquer sur Rechercher
    await page.getByRole('button', { name: 'Marrakech' }).click();

    await expect(page.getByText('Riad Yasmine Palace')).toBeVisible();
    await expect(page.getByText('Riad Dar Casablanca')).toHaveCount(0);
  });

  test('recliquer sur le chip ville déjà sélectionné le désélectionne', async ({ page }) => {
    // BUG connu (anomalie 3 du plan) : recliquer sur le chip de ville déjà
    // sélectionné ne le désélectionne pas (comportement radio à sens unique).
    // Test écrit pour le comportement ATTENDU (désélection au reclic) ; passera
    // quand le bug sera corrigé.
    test.fail();

    // Cliquer sur le chip Casablanca
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await expect(page.getByTestId('search-bar')).toHaveValue('Casablanca');

    // Cliquer une seconde fois sur le chip Casablanca déjà actif
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await expect(page.getByTestId('search-bar')).toHaveValue('');
  });

  test('le bouton clear réinitialise la ville et les résultats', async ({ page }) => {
    // BUG connu (anomalie 4 du plan) : vider le champ via le bouton clear ne
    // réinitialise ni la sélection du chip, ni la liste de résultats affichée.
    // Test écrit pour le comportement ATTENDU (réinitialisation immédiate) ;
    // passera quand le bug sera corrigé.
    test.fail();

    // Cliquer sur le chip Casablanca puis sur Rechercher
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page.getByText('Riad Dar Casablanca')).toBeVisible();

    // Cliquer sur le bouton clear de la barre de recherche
    await page.getByTestId('search-bar-clear-icon').click();

    await expect(page.getByTestId('search-bar')).toHaveValue('');
    await expect(page.getByText('Riad Dar Casablanca')).toHaveCount(0);
  });

  test('une recherche texte sans correspondance n\'affiche aucun résultat', async ({ page }) => {
    // BUG connu (anomalie 5 du plan) : la recherche texte libre ne filtre pas
    // réellement les résultats ; un terme absurde renvoie les 6 riads. Test
    // écrit pour le comportement ATTENDU (aucun résultat) ; passera quand le
    // bug sera corrigé.
    test.fail();

    // Saisir le terme absurde dans la barre de recherche puis cliquer sur Rechercher
    await page.getByTestId('search-bar').fill('Xylophonia9999');
    await page.getByRole('button', { name: 'Rechercher' }).click();

    await expect(page.getByText('Aucun riad ne correspond à vos critères')).toBeVisible();
    await expect(page.getByTestId('card').filter({ hasText: 'DH/nuit' })).toHaveCount(0);
  });

  test('une recherche texte du nom d\'une ville filtre sur cette ville', async ({ page }) => {
    // BUG connu (anomalie 5 du plan, variante) : taper le nom d'une ville sans
    // cliquer son chip ne filtre pas les résultats. Test écrit pour le
    // comportement ATTENDU (filtrage sur la ville saisie) ; passera quand le
    // bug sera corrigé.
    test.fail();

    // Taper Marrakech dans la barre de recherche puis appuyer sur Entrée
    await page.getByTestId('search-bar').fill('Marrakech');
    await page.getByTestId('search-bar').press('Enter');

    await expect(page.getByText('Riad Yasmine Palace')).toBeVisible();
    await expect(page.getByText('Riad Dar Casablanca')).toHaveCount(0);
  });

  test("le filtre '< 150 DH' exclut les riads à exactement 150 DH", async ({ page }) => {
    // BUG connu (anomalie 6 du plan) : le raccourci '< 150 DH' inclut en
    // réalité les riads à exactement 150DH/nuit. Test écrit pour le
    // comportement ATTENDU (exclusion stricte) ; passera quand le bug sera
    // corrigé.
    test.fail();

    // Déplier Filtres, cliquer sur le raccourci '< 150 DH'
    const filtresToggle = page.getByText('Filtres', { exact: true }).locator('..').getByRole('button');
    await filtresToggle.click();
    await page.getByRole('button', { name: '< 150 DH' }).click();

    // Replier les filtres puis cliquer sur Rechercher (sans ville)
    await filtresToggle.click();
    await page.getByRole('button', { name: 'Rechercher' }).click();

    await expect(page.getByText('Riad Yasmine Palace')).toHaveCount(0);
  });

  test('le filtre équipement Piscine réduit la liste des résultats', async ({ page }) => {
    // BUG connu (anomalie 7 du plan) : les chips équipements n'ont aucun effet
    // observé sur les résultats. Test écrit pour le comportement ATTENDU (le
    // filtre réduit la liste) ; passera quand le bug sera corrigé.
    test.fail();

    // Cliquer sur Rechercher sans filtre pour obtenir une baseline
    await page.getByRole('button', { name: 'Rechercher' }).click();
    const resultCards = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    const baselineCount = await resultCards.count();

    // Déplier Filtres, cliquer sur le chip équipement Piscine, replier, Rechercher
    const filtresToggle = page.getByText('Filtres', { exact: true }).locator('..').getByRole('button');
    await filtresToggle.click();
    await page.getByRole('button', { name: 'Piscine' }).first().click();
    await filtresToggle.click();
    await page.getByRole('button', { name: 'Rechercher' }).click();

    const filteredCount = await resultCards.count();
    expect(filteredCount).toBeLessThan(baselineCount);
  });
});
