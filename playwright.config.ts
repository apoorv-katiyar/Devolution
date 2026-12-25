/*
 * Copyright 2023 The Backstage Authors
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

import { defineConfig } from '@playwright/test';
import { generateProjects } from '@backstage/e2e-test-utils/playwright';

// The tests use their own ports, so they can run while the app is running.
const app = 'http://localhost:3100';
const backend = 'http://localhost:7107';

const env = {
  APP_CONFIG_app_baseUrl: app,
  APP_CONFIG_backend_baseUrl: backend,
  APP_CONFIG_backend_listen_port: new URL(backend).port,
  APP_CONFIG_backend_cors_origin: app,
  // Placeholders, so the tests run without a real GitHub OAuth App.
  APP_CONFIG_auth_providers_github_development_clientId: 'e2e-placeholder-id',
  APP_CONFIG_auth_providers_github_development_clientSecret:
    'e2e-placeholder-secret',
  // A guest provider, so the tests can sign in. It is off everywhere else.
  APP_CONFIG_auth_providers_guest_userEntityRef: 'user:default/apoorv-katiyar',
};

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  timeout: 60_000,

  expect: {
    timeout: 30_000,
  },

  fullyParallel: true,

  webServer: [
    { command: 'yarn start app', url: app, env, timeout: 180_000 },
    {
      command: 'yarn start backend',
      url: `${backend}/.backstage/health/v1/readiness`,
      env,
      timeout: 180_000,
    },
  ],

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  reporter: [['html', { open: 'never', outputFolder: 'e2e-test-report' }]],

  use: {
    actionTimeout: 0,
    baseURL: app,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },

  outputDir: 'node_modules/.cache/e2e-test-results',

  projects: generateProjects(), // Find all packages with e2e-test folders
});
