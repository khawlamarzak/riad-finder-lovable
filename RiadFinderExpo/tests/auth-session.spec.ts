// Vérifie DEUX stratégies pour obtenir une session connectée :
//   A. réinjecter auth.json via storageState, sans refaire la connexion
//   B. rejouer la connexion via le helper login()
//
// Prérequis : `npx playwright test tests/seed.spec.ts` doit avoir généré
// playwright/.auth/auth.json au préalable.

import { test, expect } from '@playwright/test';
import { BASE_URL, login } from './helpers/auth';

// ── A. storageState seul ────────────────────────────────────────────────────
test.describe('Session via storageState (sans reconnexion)', () => {
  test.use({ storageState: 'playwright/.auth/auth.json' });

  // ÉCHEC ATTENDU aujourd'hui : le token est bien réinjecté dans localStorage,
  // mais la navigation lit `state.auth.token` depuis Redux
  // (src/navigation/index.tsx) et le store n'est jamais réhydraté au démarrage
  // (pas de redux-persist dans src/store/index.ts, aucun bootstrap dans
  // App.tsx). L'app repart donc sur l'accueil public.
  //
  // Ce test est volontairement marqué `fail` plutôt que supprimé : le jour où
  // la réhydratation sera ajoutée, il se mettra à passer et Playwright le
  // signalera comme une erreur — c'est le rappel pour basculer les tests
  // authentifiés de login() vers storageState (bien plus rapide).
  test.fail();

  test('accède directement à la page de recherche connectée', async ({ page }) => {
    await page.goto(BASE_URL);

    // Le token doit bien être réinjecté dans le storage par Playwright.
    const token = await page.evaluate(() => window.localStorage.getItem('userToken'));
    expect(token, 'auth.json doit fournir un userToken').toBeTruthy();

    // Attendu si le storageState suffisait : l'écran connecté s'affiche.
    await expect(page.getByText('Casablanca').first()).toBeVisible({ timeout: 10000 });

    // Et l'app ne doit PAS proposer de se connecter.
    await expect(page.getByRole('button', { name: 'Se connecter' })).toHaveCount(0);
  });
});

// ── B. login helper ─────────────────────────────────────────────────────────
test.describe('Session via le helper login()', () => {
  test('accède à la page de recherche connectée', async ({ page }) => {
    await login(page);

    await expect(page.getByText('Casablanca').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toHaveCount(0);
  });
});
