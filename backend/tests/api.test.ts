import request from 'supertest';
import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { ModelRegistry } from '../src/modelRegistry.js';
import { authRouter } from '../src/routes/auth.js';
import { adminRouter } from '../src/routes/admin.js';

function makeApp() {
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());
  const registry = new ModelRegistry(app);
  registry.loadAll();
  app.use('/auth', authRouter());
  app.use('/admin', adminRouter(registry));
  return { app, registry };
}

describe('Dynamic CRUD + RBAC', () => {
  const { app } = makeApp();
  let adminToken: string;
  let viewerToken: string;

  it('issues tokens', async () => {
    const r1 = await request(app).post('/auth/login').send({ userId: '1', role: 'Admin' });
    adminToken = r1.body.token;
    expect(adminToken).toBeTruthy();
    const r2 = await request(app).post('/auth/login').send({ userId: '2', role: 'Viewer' });
    viewerToken = r2.body.token;
    expect(viewerToken).toBeTruthy();
  });

  it('lists models', async () => {
    const res = await request(app).get('/admin/models');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('creates and reads Product with RBAC', async () => {
    // create as Admin
    const create = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test', price: 10 });
    expect(create.status).toBe(201);

    // read as Viewer
    const list = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
  });
});
