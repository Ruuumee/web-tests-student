import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

const mimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export function buildAdvertisement() {
  return {
    title: `QA lab ${Date.now()} ${randomUUID().slice(0, 8)}`,
    description: 'Объявление для автотеста лабораторная №4',
    price: 1900,
    quantity: 2,
  };
}

export async function createAdvertisement(request, auth, data, photoPath) {
  const res = await request.post('/api/v1/advertisement', {
    headers: { Authorization: `Bearer ${auth.token}` },
    multipart: {
      title: data.title,
      description: data.description,
      price: String(data.price),
      quantity: String(data.quantity),
      photos: {
        name: basename(photoPath),
        mimeType: mimeTypes[extname(photoPath).toLowerCase()],
        buffer: await readFile(photoPath),
      },
    },
  });
  if (res.status() !== 201) {
    throw new Error(`Создание объявления: ожидали 201, получили ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function deleteOwnAdvertisement(request, auth, id) {
  const headers = { Authorization: `Bearer ${auth.token}` };
  const params = { id };

  const found = await request.get('/api/v1/advertisement', { params });
  if (found.status() === 404) return;
  if (!found.ok()) {
    throw new Error(`Проверка владельца ${id}: статус ${found.status()}`);
  }

  const { user_id: ownerId } = await found.json();
  if (ownerId !== auth.user.id) {
    throw new Error(`Объявление ${id} принадлежит другому пользователю, не удаляю`);
  }

  const res = await request.delete('/api/v1/advertisement', { headers, params });
  if (res.status() !== 204) {
    throw new Error(`Удаление ${id}: ожидали 204, получили ${res.status()}`);
  }
}
