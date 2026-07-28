import { test, expect } from '@playwright/test';

test('cliquer sur Créer un compte ouvre la page d\'inscription', async ({ page }) => {
  // 1. Aller sur la page d'accueil
  await page.goto('http://localhost:8081');

  // 2. Vérifier qu'on est bien sur l'accueil
  await expect(page.getByText('RiadFinder')).toBeVisible();

  // 3. CLIQUER sur le bouton "Créer un compte"
  await page.getByText('Créer un compte').click();

  // 4. Vérifier qu'on est arrivé sur la page d'inscription
  // (on cherche un champ ou un texte propre à cette page)
await expect(page.getByText('Nom complet').first()).toBeVisible();});