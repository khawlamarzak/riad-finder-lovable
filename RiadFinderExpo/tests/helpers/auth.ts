// Helper de connexion partagé par le seed et les tests authentifiés.
//
// À utiliser à la place de `storageState` : cette application ne réhydrate pas
// le token au démarrage, donc rejouer la connexion est aujourd'hui le seul
// moyen fiable d'obtenir un écran connecté. Voir la note dans tests/seed.spec.ts.

import { Page, expect } from '@playwright/test';

export const BASE_URL = 'http://localhost:8081';
export const TEST_EMAIL = 'lala123@gmail.com';
export const TEST_PASSWORD = '123456789';

/**
 * Connecte l'utilisateur de test et attend l'écran connecté.
 * Part de l'accueil public et laisse la page sur l'écran d'accueil connecté.
 */
export async function login(
  page: Page,
  email: string = TEST_EMAIL,
  password: string = TEST_PASSWORD,
): Promise<void> {
  await page.goto(BASE_URL);

  // Sur l'accueil, 'Se connecter' navigue vers l'écran Connexion.
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();

  // Les labels react-native-paper ne sont pas associés aux inputs :
  // on cible par `type`, qui est stable.
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);

  // Le bouton reste désactivé tant qu'un champ est vide : attendre qu'il soit
  // actif garantit que le formulaire a pris les valeurs avant le clic.
  const submit = page.getByRole('button', { name: 'Se connecter' });
  await expect(submit).toBeEnabled();
  await submit.click();

  // Preuve de connexion : l'écran connecté affiche 'Casablanca'.
  await expect(page.getByText('Casablanca').first()).toBeVisible({ timeout: 15000 });
}
