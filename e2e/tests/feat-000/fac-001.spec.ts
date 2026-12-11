import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type APIResponse } from '@playwright/test';
import { backendReadinessURL, backendURL } from '../../support/backend';

const seed = JSON.parse(
  readFileSync(resolve(__dirname, '../../fixtures/feat-000-foundation.seed.json'), 'utf8'),
);
const scenarioFixtures = Object.fromEntries(
  seed.scenarios['FAC-001'].map((fixtureId: string) => [fixtureId, seed.fixtures[fixtureId]]),
);
const service = scenarioFixtures['foundation-running-service'];
const exchange = scenarioFixtures['foundation-health-exchange'];

test('The running FanMate API reports its service status', { tag: ['@FEAT-000', '@FAC-001'] }, async ({ request }) => {
  await test.step('Given the FanMate FastAPI service is running', async () => {
    await expect(await request.get(backendReadinessURL), `${service.service} is ${service.state}`).toBeOK();
  });

  const response: APIResponse = await test.step('When a client sends a GET request to /api/health', async () => {
    return request.fetch(new URL(exchange.request.path, backendURL).href, {
      method: exchange.request.method,
      maxRedirects: 0,
    });
  });

  await test.step('Then the API responds with HTTP 200', async () => {
    expect(response.status()).toBe(exchange.expectedResponse.statusCode);
  });

  await test.step('And the JSON response reports the service status as "ok"', async () => {
    expect(await response.json()).toMatchObject(exchange.expectedResponse.body);
  });
});
