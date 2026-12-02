import { expect, test } from '@playwright/test';

const API_BASE_URL = process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com';

interface PostPayload {
  readonly userId: number;
  readonly id: number;
  readonly title: string;
  readonly body: string;
}

function isPostPayload(value: unknown): value is PostPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  return (
    'userId' in value &&
    typeof value.userId === 'number' &&
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'body' in value &&
    typeof value.body === 'string'
  );
}

test.describe('API — Contrato básico com Playwright request fixture', () => {
  test('GET /posts retorna HTTP 200 e lista não vazia com contrato válido', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/posts`);

    expect(response.status()).toBe(200);

    const payload: unknown = await response.json();
    expect(Array.isArray(payload)).toBe(true);

    if (Array.isArray(payload)) {
      expect(payload.length).toBeGreaterThan(0);
      expect(isPostPayload(payload[0])).toBe(true);
    }
  });

  test('GET /posts/1 retorna o item esperado', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/posts/1`);

    expect(response.status()).toBe(200);

    const payload: unknown = await response.json();
    expect(isPostPayload(payload)).toBe(true);
    if (isPostPayload(payload)) {
      expect(payload.id).toBe(1);
    }
  });

  test('GET /posts/999999 retorna HTTP 404 para recurso inexistente', async ({ request }) => {
    const response = await request.get(`${API_BASE_URL}/posts/999999`);

    expect(response.status()).toBe(404);
  });

  test('POST /posts cria recurso e devolve os dados enviados com HTTP 201', async ({ request }) => {
    const newPost = {
      userId: 1,
      title: 'QA Playwright API check',
      body: 'Verificação automatizada de contrato REST.',
    };

    const response = await request.post(`${API_BASE_URL}/posts`, { data: newPost });

    expect(response.status()).toBe(201);

    const payload: unknown = await response.json();
    expect(isPostPayload(payload)).toBe(true);
    if (isPostPayload(payload)) {
      expect(payload.title).toBe(newPost.title);
      expect(payload.userId).toBe(newPost.userId);
    }
  });
});
