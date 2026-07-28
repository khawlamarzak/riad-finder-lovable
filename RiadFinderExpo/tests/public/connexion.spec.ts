// spec: specs/riadfinder-public-pages.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Page de connexion', () => {
  test("affiche tous les éléments du formulaire", async ({ page }) => {
    // 1. Naviguer vers l'accueil puis cliquer sur 'Se connecter'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();

    // 2. Vérifier la présence des éléments du formulaire
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByText('Mot de passe oublié ?')).toBeVisible();

    const loginButton = page.getByRole('button', { name: 'Se connecter' });
    await expect(loginButton).toBeVisible();
    await expect(loginButton).toBeDisabled();

    await expect(page.getByText('ou', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continuer avec Google' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continuer avec Facebook' })).toBeVisible();
    await expect(page.getByText('Créer un compte').nth(1)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Home, back' })).toBeVisible();
  });

  test("le bouton 'Se connecter' est désactivé par défaut", async ({ page }) => {
    // 1. Arriver sur la page Connexion sans remplir aucun champ
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeDisabled();
  });

  test("le bouton reste désactivé si seul l'email est renseigné", async ({ page }) => {
    // 1. Remplir uniquement le champ 'Email' avec 'test@example.com', laisser le mot de passe vide
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="email"]').fill('test@example.com');

    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeDisabled();
  });

  test("le bouton reste désactivé si seul le mot de passe est renseigné", async ({ page }) => {
    // 1. Remplir uniquement le champ 'Mot de passe' avec '123456', laisser l'email vide
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="password"]').fill('123456');

    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeDisabled();
  });

  test("le bouton devient actif quand les deux champs sont remplis", async ({ page }) => {
    // 1. Remplir 'Email' avec 'test@example.com' et 'Mot de passe' avec '123456'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="email"]').fill('test@example.com');
    await page.locator('input[type="password"]').fill('123456');

    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeEnabled();
  });

  test("affiche une erreur si l'email est invalide", async ({ page }) => {
    // 1. Remplir 'Email' avec 'email-invalide' et 'Mot de passe' avec '123456'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="email"]').fill('email-invalide');
    await page.locator('input[type="password"]').fill('123456');

    // 2. Cliquer sur 'Se connecter'
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByText('Veuillez entrer un email valide').first()).toBeVisible();
  });

  test("affiche une erreur si le mot de passe est trop court", async ({ page }) => {
    // 1. Remplir 'Email' avec 'test@example.com' et 'Mot de passe' avec '123'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="email"]').fill('test@example.com');
    await page.locator('input[type="password"]').fill('123');

    // 2. Cliquer sur 'Se connecter'
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByText('Le mot de passe doit contenir au moins 6 caractères').first()).toBeVisible();
  });

  test("affiche une erreur avec des identifiants inexistants", async ({ page }) => {
    // 1. Remplir 'Email' avec 'nonexistent-user-xyz@example.com' et 'Mot de passe' avec '123456'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="email"]').fill('nonexistent-user-xyz@example.com');
    await page.locator('input[type="password"]').fill('123456');

    // 2. Cliquer sur 'Se connecter'
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByText('Email ou mot de passe incorrect').first()).toBeVisible();
    // Aucune redirection vers une zone connectée n'a lieu
    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
  });

  test("bascule la visibilité du mot de passe", async ({ page }) => {
    // 1. Saisir une valeur dans le champ 'Mot de passe'
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    // locator stable : le `type` change au clic sur l'œil, pas le testid
    const passwordInput = page.locator('[data-testid="text-input-outlined"]').nth(1);
    await passwordInput.fill('123456');
    await expect(passwordInput).toHaveValue('123456');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // 2. Cliquer sur l'icône œil
    // react-native-web retire l'attribut `type` au lieu de le passer à "text"
    await page.locator('[data-testid="right-icon-adornment"]').click();
    await expect(passwordInput).not.toHaveAttribute('type', 'password');
    await expect(passwordInput).toHaveValue('123456');
  });

  test("navigue vers la page d'inscription via le lien de bas de page", async ({ page }) => {
    // 1. Sur la page Connexion, cliquer sur le lien 'Créer un compte' en bas de page
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.getByText('Créer un compte').nth(1).click();

    await expect(page.getByRole('heading', { name: 'Inscription' })).toBeVisible();
  });

  test("revient à l'accueil via le bouton retour", async ({ page }) => {
    // 1. Sur la page Connexion atteinte depuis l'accueil, cliquer sur le bouton de retour en haut à gauche
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.getByRole('button', { name: 'Home, back' }).click();

    await expect(page.getByText('🏛️ RiadFinder')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Créer un compte' })).toBeVisible();
  });

  test("réinitialise le formulaire après rafraîchissement", async ({ page }) => {
    // 1. Remplir partiellement le formulaire de connexion puis recharger la page (F5)
    await page.goto('http://localhost:8081');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.locator('input[type="email"]').fill('test@example.com');

    await page.reload();
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.locator('input[type="email"]')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeDisabled();
  });
});
