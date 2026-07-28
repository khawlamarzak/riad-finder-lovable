// spec: specs/riadfinder-public-pages.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Page d\'accueil', () => {
  test('affiche le titre, le sous-titre et les 3 boutons', async ({ page }) => {
    // naviguer vers http://localhost:8081, vérifier que '🏛️ RiadFinder' est visible,
    // que le sous-titre est visible, et que les boutons 'Se connecter', 'Créer un compte'
    // et 'Explorer sans compte' sont visibles.
    await page.goto('http://localhost:8081');

    await expect(page.getByText('🏛️ RiadFinder')).toBeVisible();
    await expect(
      page.getByText('🇲🇦 Découvrez l\'authenticité du Maroc Réservez les plus beaux riads traditionnels')
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Explorer sans compte' })).toBeVisible();
  });

  test('navigue vers la page d\'inscription', async ({ page }) => {
    // depuis l'accueil, cliquer 'Créer un compte', vérifier que la page Inscription
    // s'affiche (champs du formulaire visibles).
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();

    await expect(page.getByRole('heading', { name: 'Inscription' })).toBeVisible();

    const fieldLabels = page.getByTestId('text-input-outlined-label-active');
    await expect(fieldLabels.nth(0)).toBeVisible(); // Nom complet
    await expect(fieldLabels.nth(1)).toBeVisible(); // Email
    await expect(fieldLabels.nth(2)).toBeVisible(); // Mot de passe
    await expect(fieldLabels.nth(3)).toBeVisible(); // Confirmer le mot de passe
  });

  test('navigue vers la page de connexion', async ({ page }) => {
    // depuis l'accueil, cliquer 'Se connecter', vérifier que la page Connexion s'affiche
    // (champs Email / Mot de passe visibles).
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();

    const fieldLabels = page.getByTestId('text-input-outlined-label-active');
    await expect(fieldLabels.nth(0)).toBeVisible(); // Email
    await expect(fieldLabels.nth(1)).toBeVisible(); // Mot de passe
  });

  test('reste correcte après rafraîchissement', async ({ page }) => {
    // charger l'accueil, recharger la page, vérifier que les 3 boutons sont de nouveau visibles.
    await page.goto('http://localhost:8081');
    await page.reload();

    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Explorer sans compte' })).toBeVisible();
  });
});
