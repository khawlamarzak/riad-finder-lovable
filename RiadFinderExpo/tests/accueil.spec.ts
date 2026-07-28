import { test, expect } from '@playwright/test';

test('la page d\'accueil affiche le titre et les boutons', async ({ page }) => {
  // 1. Aller sur l'application
  await page.goto('http://localhost:8081');

  // 2. Vérifier que le titre "RiadFinder" est visible
  await expect(page.getByText('RiadFinder')).toBeVisible();

  // 3. Vérifier que le bouton "Se connecter" est visible
  await expect(page.getByText('Se connecter')).toBeVisible();

  // 4. Vérifier que le bouton "Créer un compte" est visible
  await expect(page.getByText('Créer un compte')).toBeVisible();
});