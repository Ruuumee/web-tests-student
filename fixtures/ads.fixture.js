import { test as base, expect } from './auth.fixture.js';
import {
  buildAdvertisement,
  createAdvertisement,
  deleteOwnAdvertisement,
} from '../helpers/advertisements.js';

export const test = base.extend({
  ads: async ({ request, auth }, use) => {
    const ids = [];
    const pending = [];
    const createRequests = [];

    const isCreateRequest = (request) =>
      request.method() === 'POST' && new URL(request.url()).pathname === '/api/v1/advertisement';

    await use({
      createRequests,

      async create(photoPath) {
        const data = buildAdvertisement();
        const created = await createAdvertisement(request, auth, data, photoPath);
        ids.push(created.id);
        return { ...data, id: created.id };
      },

      track(page) {
        page.on('request', (request) => {
          if (isCreateRequest(request)) createRequests.push(request.url());
        });
        page.on('response', (response) => {
          if (isCreateRequest(response.request()) && response.status() === 201) {
            pending.push(response.json().then((body) => ids.push(body.id)));
          }
        });
      },
    });

    const results = await Promise.allSettled(pending);
    for (const id of ids) {
      results.push(...(await Promise.allSettled([deleteOwnAdvertisement(request, auth, id)])));
    }
    const errors = results.filter((r) => r.status === 'rejected').map((r) => r.reason.message);
    if (errors.length > 0) {
      throw new Error(`Очистка не удалась:\n${errors.join('\n')}`);
    }
  },
});

export { expect };
