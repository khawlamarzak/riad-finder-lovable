// spec: specs/riadfinder-public-pages.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe("Page d'inscription", () => {
  test('affiche tous les éléments du formulaire', async ({ page }) => {
    // 1. Naviguer vers l'accueil puis cliquer sur 'Créer un compte'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await expect(page.getByRole('heading', { name: 'Inscription' })).toBeVisible();

    // 2. Vérifier la présence des éléments du formulaire
    const fields = page.locator('[data-testid="text-input-outlined"]');
    await expect(fields).toHaveCount(4);
    await expect(fields.nth(0)).toBeVisible(); // Nom complet
    await expect(fields.nth(1)).toBeVisible(); // Email
    await expect(fields.nth(2)).toBeVisible(); // Mot de passe
    await expect(fields.nth(3)).toBeVisible(); // Confirmer le mot de passe

    const visibilityIcons = page.locator('[data-testid="right-icon-adornment"]');
    await expect(visibilityIcons).toHaveCount(2);
    await expect(visibilityIcons.nth(0)).toBeVisible(); // icône de visibilité du champ Mot de passe
    await expect(visibilityIcons.nth(1)).toBeVisible(); // icône de visibilité du champ Confirmer le mot de passe

    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeEnabled();

    await expect(page.getByText('ou', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: "S'inscrire avec Google" })).toBeVisible();
    await expect(page.getByRole('button', { name: "S'inscrire avec Facebook" })).toBeVisible();

    await expect(page.getByText('Vous avez déjà un compte ?')).toBeVisible();
    await expect(page.getByText('Se connecter').nth(1)).toBeVisible();

    await expect(page.getByRole('button', { name: 'Home, back' })).toBeVisible();
  });

  test('affiche une erreur si tous les champs sont vides', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();

    // 1. Sur la page Inscription, cliquer directement sur le bouton 'Créer un compte' sans remplir aucun champ
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await expect(page.getByText('Veuillez remplir tous les champs')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Inscription' })).toBeVisible();
  });

  test("affiche une erreur si l'email est invalide", async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    const fields = page.locator('[data-testid="text-input-outlined"]');

    // 1. Remplir 'Nom complet' avec 'Test User', 'Email' avec 'email-invalide', 'Mot de passe' avec '123', 'Confirmer le mot de passe' avec '456'
    await fields.nth(0).fill('Test User');
    await fields.nth(1).fill('email-invalide');
    await fields.nth(2).fill('123');
    await fields.nth(3).fill('456');

    // 2. Cliquer sur 'Créer un compte'
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await expect(page.getByText('Veuillez entrer un email valide')).toBeVisible();
  });

  test('affiche une erreur si les mots de passe diffèrent', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    const fields = page.locator('[data-testid="text-input-outlined"]');

    // 1. Remplir 'Nom complet' avec 'Test User', 'Email' avec 'test@example.com', 'Mot de passe' avec '123', 'Confirmer le mot de passe' avec '456'
    await fields.nth(0).fill('Test User');
    await fields.nth(1).fill('test@example.com');
    await fields.nth(2).fill('123');
    await fields.nth(3).fill('456');

    // 2. Cliquer sur 'Créer un compte'
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await expect(page.getByText('Les mots de passe ne correspondent pas')).toBeVisible();
  });

  test('affiche une erreur si le mot de passe est trop court', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    const fields = page.locator('[data-testid="text-input-outlined"]');

    // 1. Remplir 'Nom complet' avec 'Test User', 'Email' avec 'test@example.com', 'Mot de passe' avec '123', 'Confirmer le mot de passe' avec '123' (identiques)
    await fields.nth(0).fill('Test User');
    await fields.nth(1).fill('test@example.com');
    await fields.nth(2).fill('123');
    await fields.nth(3).fill('123');

    // 2. Cliquer sur 'Créer un compte'
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await expect(page.getByText('Le mot de passe doit contenir au moins 6 caractères')).toBeVisible();
  });

  test('bascule la visibilité du mot de passe', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    const passwordField = page.locator('[data-testid="text-input-outlined"]').nth(2);
    const visibilityIcons = page.locator('[data-testid="right-icon-adornment"]');

    // 1. Saisir une valeur dans le champ 'Mot de passe'
    await passwordField.fill('Secret123');
    await expect(passwordField).toHaveAttribute('type', 'password');
    await expect(passwordField).toHaveValue('Secret123');

    // 2. Cliquer sur l'icône œil du champ 'Mot de passe'
    // react-native-web retire l'attribut `type` au lieu de le passer à "text"
    await visibilityIcons.nth(0).click();
    await expect(passwordField).not.toHaveAttribute('type', 'password');

    // 3. Cliquer à nouveau sur l'icône œil
    await visibilityIcons.nth(0).click();
    await expect(passwordField).toHaveAttribute('type', 'password');
  });

  test('bascule la visibilité de la confirmation du mot de passe', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    const confirmField = page.locator('[data-testid="text-input-outlined"]').nth(3);
    const visibilityIcons = page.locator('[data-testid="right-icon-adornment"]');

    // 1. Saisir une valeur dans le champ 'Confirmer le mot de passe'
    await confirmField.fill('Secret123');
    await expect(confirmField).toHaveAttribute('type', 'password');

    // 2. Cliquer sur l'icône œil correspondante
    // react-native-web retire l'attribut `type` au lieu de le passer à "text"
    await visibilityIcons.nth(1).click();
    await expect(confirmField).not.toHaveAttribute('type', 'password');

    // puis peut être masqué à nouveau via un second clic
    await visibilityIcons.nth(1).click();
    await expect(confirmField).toHaveAttribute('type', 'password');
  });

  test("le bouton 'Créer un compte' n'est jamais désactivé", async ({ page }) => {
    await page.goto('http://localhost:8081');

    // 1. Arriver sur la page Inscription sans remplir aucun champ
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeEnabled();
  });

  test('navigue vers la page de connexion via le lien de bas de page', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();

    // 1. Sur la page Inscription, cliquer sur le lien 'Se connecter' en bas de page
    await page.getByText('Se connecter').nth(1).click();
    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
  });

  test("revient à l'accueil via le bouton retour", async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();

    // 1. Sur la page Inscription atteinte depuis l'accueil, cliquer sur le bouton de retour en haut à gauche
    await page.getByRole('button', { name: 'Home, back' }).click();
    await expect(page.getByText('🏛️ RiadFinder')).toBeVisible();
  });

  test('réinitialise le formulaire après rafraîchissement', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    const fields = page.locator('[data-testid="text-input-outlined"]');

    // 1. Remplir partiellement le formulaire d'inscription puis recharger la page (F5)
    await fields.nth(0).fill('Test User');
    await fields.nth(1).fill('test@example.com');

    await page.reload();
    await page.getByRole('button', { name: 'Créer un compte' }).click();

    const fieldsAfterReload = page.locator('[data-testid="text-input-outlined"]');
    await expect(fieldsAfterReload.nth(0)).toHaveValue('');
    await expect(fieldsAfterReload.nth(1)).toHaveValue('');
    await expect(fieldsAfterReload.nth(2)).toHaveValue('');
    await expect(fieldsAfterReload.nth(3)).toHaveValue('');
  });
});
