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

import { test, expect } from '@playwright/test';

test('App should render the welcome page', async ({ page }) => {
  await page.goto('/');

  const enterButton = page.getByRole('button', { name: 'Enter' });
  await expect(enterButton).toBeVisible();
  await enterButton.click();

  const nav = page.getByRole('navigation', { name: 'sidebar nav' });
  await expect(
    nav.getByRole('link', { name: 'Catalog', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'APIs', exact: true }),
  ).toBeVisible();
});

test('Catalog lists the example component', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter' }).click();

  await expect(
    page.getByRole('link', { name: 'example-website' }),
  ).toBeVisible();

  const nav = page.getByRole('navigation', { name: 'sidebar nav' });
  await expect(nav.getByRole('link', { name: 'Notifications' })).toHaveCount(0);
});

test('Unused backend plugins are not installed', async ({ request }) => {
  for (const plugin of ['kubernetes', 'mcp-actions', 'notifications']) {
    const response = await request.get(`http://localhost:7007/api/${plugin}/`);
    expect(response.status(), plugin).toBe(404);
  }
});

test('Sign-in page offers GitHub and guest', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Sign in using GitHub')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enter' })).toBeVisible();
});

test('GitHub sign-in redirects to GitHub', async ({ request }) => {
  const response = await request.get(
    'http://localhost:7007/api/auth/github/start?env=development&scope=read:user',
    { maxRedirects: 0 },
  );

  expect(response.status()).toBe(302);
  const target = new URL(response.headers().location);
  expect(target.origin + target.pathname).toBe(
    'https://github.com/login/oauth/authorize',
  );
  expect(target.searchParams.get('redirect_uri')).toBe(
    'http://localhost:7007/api/auth/github/handler/frame',
  );
});

test('Repository owner can be matched to a catalog user', async ({
  request,
}) => {
  const session = await request.post(
    'http://localhost:7007/api/auth/guest/refresh',
  );
  const { backstageIdentity } = await session.json();

  const user = await request.get(
    'http://localhost:7007/api/catalog/entities/by-name/user/default/apoorv-katiyar',
    { headers: { Authorization: `Bearer ${backstageIdentity.token}` } },
  );
  expect(user.status()).toBe(200);
});
