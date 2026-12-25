/*
 * Copyright 2020 The Backstage Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { test, expect, Page } from '@playwright/test';

const app = 'http://localhost:3100';
const backend = 'http://localhost:7107';

// A real GitHub sign-in cannot be automated, so the tests answer the app's
// request for a GitHub session with a guest session. The guest provider is
// enabled for test runs only, see playwright.config.ts.
async function signIn(page: Page) {
  const guest = await page.request.post(`${backend}/api/auth/guest/refresh`);
  const session = await guest.json();

  await page.route(`${backend}/api/auth/github/refresh*`, route =>
    route.fulfill({
      headers: {
        'Access-Control-Allow-Origin': app,
        'Access-Control-Allow-Credentials': 'true',
      },
      json: {
        ...session,
        providerInfo: {
          accessToken: 'e2e',
          scope: 'read:user',
          expiresInSeconds: 3600,
        },
      },
    }),
  );
}

test('Sign-in page offers only GitHub', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Sign in using GitHub')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enter' })).toHaveCount(0);
});

test('GitHub sign-in redirects to GitHub', async ({ request }) => {
  const response = await request.get(
    `${backend}/api/auth/github/start?env=development&scope=read:user`,
    { maxRedirects: 0 },
  );

  expect(response.status()).toBe(302);
  const target = new URL(response.headers().location);
  expect(target.origin + target.pathname).toBe(
    'https://github.com/login/oauth/authorize',
  );
  expect(target.searchParams.get('redirect_uri')).toBe(
    `${backend}/api/auth/github/handler/frame`,
  );
});

// Sign-in accepts any GitHub account whose username equals a user in the catalog.
// "guest" is a real GitHub account, so a demo user with that name would let it in.
test('Only the listed people can sign in', async ({ request }) => {
  const session = await request.post(`${backend}/api/auth/guest/refresh`);
  const { backstageIdentity } = await session.json();

  const users = await request.get(
    `${backend}/api/catalog/entities?filter=kind=user`,
    { headers: { Authorization: `Bearer ${backstageIdentity.token}` } },
  );
  const names = (await users.json()).map(
    (user: { metadata: { name: string } }) => user.metadata.name,
  );
  expect(names).toEqual(['apoorv-katiyar']);
});

test('Unused backend plugins are not installed', async ({ request }) => {
  for (const plugin of [
    'kubernetes',
    'mcp-actions',
    'notifications',
    'proxy',
  ]) {
    const response = await request.get(`${backend}/api/${plugin}/`);
    expect(response.status(), plugin).toBe(404);
  }
});

test('Sidebar links only to useful pages', async ({ page }) => {
  await signIn(page);
  await page.goto('/');

  const nav = page.getByRole('navigation', { name: 'sidebar nav' });
  for (const name of ['Home', 'Catalog', 'Create', 'APIs', 'Docs']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
  for (const name of ['Notifications', 'Catalog Graph', 'Visualizer']) {
    await expect(nav.getByRole('link', { name })).toHaveCount(0);
  }
});

test('Catalog lists the portal itself', async ({ page }) => {
  await signIn(page);
  await page.goto('/catalog');

  await expect(
    page.getByRole('link', { name: 'Devolution', exact: true }).last(),
  ).toBeVisible();
});

test('Template asks for an owner', async ({ page }) => {
  await signIn(page);
  await page.goto('/create/templates/default/nodejs-service');

  await expect(page.getByLabel('Name')).toBeVisible();
  await expect(page.getByLabel('Owner')).toBeVisible();
});

test('Home page works without outside services', async ({ page }) => {
  const errors: string[] = [];
  const outside: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    const { protocol, hostname, href } = new URL(request.url());
    if (protocol.startsWith('http') && hostname !== 'localhost') {
      outside.push(href);
    }
  });
  await signIn(page);
  const visitSaved = page.waitForResponse(
    response =>
      response.request().method() === 'PUT' &&
      response.url().includes('/api/user-settings/'),
  );
  await page.goto('/catalog/default/component/devolution');
  await visitSaved;

  // Look for any visit, because the tests share a user and overwrite each other's.
  await page.goto('/');
  await expect(page.getByText(/^\d+ times?$/).first()).toBeVisible();
  await page.getByRole('link', { name: 'software catalog' }).click();
  await expect(page.getByText('Devolution Catalog')).toBeVisible();

  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});

test('TechDocs tab is hidden when there is no documentation', async ({
  page,
}) => {
  await signIn(page);
  await page.goto('/catalog/default/component/devolution');

  const tabs = page.getByRole('navigation', { name: 'Content navigation' });
  await expect(tabs.getByRole('link', { name: 'Overview' })).toBeVisible();
  await expect(tabs.getByRole('link', { name: 'TechDocs' })).toHaveCount(0);
});
