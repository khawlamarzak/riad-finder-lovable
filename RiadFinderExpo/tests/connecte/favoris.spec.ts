// spec: specs/riadfinder-favoris.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { login } from '../helpers/auth';

test.describe('Page Favoris (connecté)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('affiche la liste des favoris existants', async ({ page }) => {
    // 1. Depuis l'écran Recherche, cliquer le lien 'Favoris' (role link) dans la tablist du bas.
    await page.getByRole('link', { name: 'Favoris' }).click();

    // 2. Lire l'en-tête de la page : le titre 'Mes Favoris' et le compteur de favoris.
    await expect(page.getByText('Mes Favoris')).toBeVisible();
    await expect(page.getByText('3 riads favoris')).toBeVisible();

    // 3. Lister les cartes de riad affichées et vérifier les 3 favoris d'origine.
    const cards = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(cards).toHaveCount(3);
    await expect(page.getByText('Riad Yasmine Palace')).toBeVisible();
    await expect(page.getByText('Riad Atlas Authentique')).toBeVisible();
    await expect(page.getByText('Riad Océan Bleu')).toBeVisible();

    // 4. Sur une carte, vérifier nom, ville, prix, note, équipement et cœur plein présents.
    const firstCard = cards.first();
    await expect(firstCard.getByText('Riad Yasmine Palace')).toBeVisible();
    await expect(firstCard.getByText('Marrakech, Médina')).toBeVisible();
    await expect(firstCard.getByText('150DH/nuit')).toBeVisible();
    await expect(firstCard.getByText('4.8 (127 avis)')).toBeVisible();
    await expect(firstCard.getByText('Wifi')).toBeVisible();
    await expect(firstCard.getByTestId('icon-button').first()).toBeVisible();

    // 5. Aucun clic sur le corps d'une carte : on reste sur l'onglet Favoris.
    await expect(page).toHaveTitle('Favoris');
  });

  test("l'onglet Favoris affiche l'état vide quand tous les favoris sont retirés", async ({ page }) => {
    const originalRiadNames = ['Riad Yasmine Palace', 'Riad Atlas Authentique', 'Riad Océan Bleu'];

    // a. Ouvrir Favoris, mémoriser les 3 favoris présents.
    await page.getByRole('link', { name: 'Favoris' }).click();
    const cards = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(cards).toHaveCount(3);
    for (const name of originalRiadNames) {
      await expect(page.getByText(name)).toBeVisible();
    }

    // b. Retirer TOUS les favoris un par un : cliquer le cœur de la première carte,
    //    ré-interroger la liste après chaque clic jusqu'à 0 carte.
    while ((await cards.count()) > 0) {
      await cards.first().getByTestId('icon-button').first().click();
    }
    await expect(cards).toHaveCount(0);

    // c. Vérifier l'état vide : texte 'Aucun favori' et la phrase d'aide.
    await expect(page.getByText('Aucun favori')).toBeVisible();
    await expect(
      page.getByText("Vous n'avez pas encore ajouté de riads à vos favoris. Découvrez nos magnifiques riads !")
    ).toBeVisible();

    // d. RESTAURER : la liste de favoris est un mock non persisté côté app
    //    (FavoritesScreen.tsx recharge mockRiads.slice(0,3) à chaque focus via
    //    useFocusEffect). Il suffit donc de changer d'onglet puis de revenir sur
    //    Favoris pour redéclencher ce rechargement et retrouver les 3 favoris
    //    d'origine ; re-liker depuis la Recherche serait un no-op (bug connu, cf.
    //    test 'ajouter un favori depuis la recherche...').
    await page.getByRole('link', { name: 'Recherche' }).click();
    await page.getByRole('link', { name: 'Favoris' }).click();

    // e. Vérifier que l'onglet Favoris ré-affiche bien les 3 riads d'origine.
    await expect(cards).toHaveCount(3);
    for (const name of originalRiadNames) {
      await expect(page.getByText(name)).toBeVisible();
    }
  });

  // BUG connu : liker depuis la Recherche est un no-op (SearchScreen.tsx:266 =
  // console.log, favoris non persistés — FavoritesScreen recharge
  // mockRiads.slice(0,3) au focus). Test écrit pour le comportement ATTENDU ;
  // passera quand les favoris seront réellement persistés.
  test('ajouter un favori depuis la recherche le fait apparaître dans l\'onglet Favoris', async ({ page }) => {
    test.fail();

    // a. Aller sur Favoris, mémoriser le nombre initial (3).
    await page.getByRole('link', { name: 'Favoris' }).click();
    const favoriCards = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(favoriCards).toHaveCount(3);

    // b. Aller sur Recherche, chip 'Casablanca' + 'Rechercher', repérer la carte
    //    'Riad Dar Casablanca' dont le cœur est en contour ; cliquer son cœur.
    await page.getByRole('link', { name: 'Recherche' }).click();
    await page.getByRole('button', { name: 'Casablanca' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    const casablancaCard = page
      .getByTestId('card')
      .filter({ hasText: 'DH/nuit' })
      .filter({ hasText: 'Riad Dar Casablanca' });
    await casablancaCard.getByTestId('icon-button').first().click();

    // c. Ouvrir Favoris → ASSERTION ATTENDUE (échoue aujourd'hui) : 'Riad Dar
    //    Casablanca' est présent et le nombre est passé à 4.
    await page.getByRole('link', { name: 'Favoris' }).click();
    await expect(favoriCards).toHaveCount(4);
    await expect(page.getByText('Riad Dar Casablanca')).toBeVisible();

    // Pas de nettoyage nécessaire : l'ajout étant un no-op, rien n'a réellement
    // été ajouté aux favoris.
  });

  test('retirer un favori depuis l\'onglet Favoris le fait disparaître', async ({ page }) => {
    // a. Ouvrir Favoris, mémoriser nombre initial (3). Cibler 'Riad Océan Bleu'.
    await page.getByRole('link', { name: 'Favoris' }).click();
    const cards = page.getByTestId('card').filter({ hasText: 'DH/nuit' });
    await expect(cards).toHaveCount(3);
    const oceanBleuCard = cards.filter({ hasText: 'Riad Océan Bleu' });
    await expect(oceanBleuCard).toHaveCount(1);

    // b. Cliquer le cœur de la carte 'Riad Océan Bleu' → la carte disparaît
    //    immédiatement ; vérifier qu'elle n'est plus dans la liste et que le
    //    nombre est 2.
    await oceanBleuCard.getByTestId('icon-button').first().click();
    await expect(cards).toHaveCount(2);
    await expect(page.getByTestId('card').filter({ hasText: 'DH/nuit' }).filter({ hasText: 'Riad Océan Bleu' })).toHaveCount(0);

    // c. RESTAURER : comme les favoris ne sont pas persistés côté app
    //    (FavoritesScreen recharge mockRiads.slice(0,3) à chaque focus), changer
    //    d'onglet puis revenir sur Favoris suffit à retrouver les 3 favoris
    //    d'origine ; re-liker depuis la Recherche serait un no-op (bug connu).
    await page.getByRole('link', { name: 'Recherche' }).click();
    await page.getByRole('link', { name: 'Favoris' }).click();
    await expect(cards).toHaveCount(3);
    await expect(page.getByText('Riad Yasmine Palace')).toBeVisible();
    await expect(page.getByText('Riad Atlas Authentique')).toBeVisible();
    await expect(page.getByText('Riad Océan Bleu')).toBeVisible();
  });

  // BUG connu : le cœur des cartes de la Recherche ne lit pas l'état favori
  // (icône décorative, onFavorite = console.log). Test écrit pour le
  // comportement ATTENDU ; passera quand le cœur reflètera l'état réel.
  test("l'état du cœur sur la Recherche reflète l'état réel de favori", async ({ page }) => {
    test.fail();

    // a. Recherche → chip 'Marrakech' + 'Rechercher' → carte 'Riad Yasmine
    //    Palace' visible (déjà favori).
    await page.getByRole('link', { name: 'Recherche' }).click();
    await page.getByRole('button', { name: 'Marrakech' }).click();
    await page.getByRole('button', { name: 'Rechercher' }).click();
    const yasmineSearchCard = page
      .getByTestId('card')
      .filter({ hasText: 'DH/nuit' })
      .filter({ hasText: 'Riad Yasmine Palace' });
    await expect(yasmineSearchCard).toBeVisible();

    // b. Ouvrir Favoris, confirmer que 'Riad Yasmine Palace' y est (lecture
    //    seule, aucune modification des favoris).
    await page.getByRole('link', { name: 'Favoris' }).click();
    await expect(
      page.getByTestId('card').filter({ hasText: 'DH/nuit' }).filter({ hasText: 'Riad Yasmine Palace' })
    ).toBeVisible();

    // c. Revenir sur l'onglet Recherche (les résultats Marrakech sont conservés).
    await page.getByRole('link', { name: 'Recherche' }).click();

    // d. ASSERTION QUI ÉCHOUE (comportement ATTENDU) : le cœur de la carte
    //    'Riad Yasmine Palace' sur Recherche devrait être en état favori/plein.
    //    Il n'existe pas d'attribut aria-pressed sur ce bouton ; l'état
    //    plein/contour se distingue uniquement par le glyphe de l'icône
    //    (police material-community) : plein = '󰋑' (U+F02D1, rouge/orange),
    //    contour = '󰋕' (U+F02D5, blanc). Aujourd'hui il reste en contour.
    const heartGlyph = yasmineSearchCard.getByTestId('icon-button').first().locator('[role="img"]');
    await expect(heartGlyph).toHaveText('󰋑');
  });
});
