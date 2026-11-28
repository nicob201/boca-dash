import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { app } from './app.js';

vi.mock('./db/client.js', async () => ({ db: await (await import('./db/test-db.js')).createTestDb() }));

let server: Server;
let base: string;
beforeAll(() => new Promise<void>((done) => {
  server = app.listen(0, () => { base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`; done(); });
}));
afterAll(() => new Promise<void>((done) => { server.close(() => done()); }));

it('read endpoints redirect a query string to the bare path, so made-up URLs never reach the database', async () => {
  for (const path of ['/api/dashboard', '/api/live']) {
    const r = await fetch(`${base}${path}?x=1`, { redirect: 'manual' });
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe(path);
  }
});
