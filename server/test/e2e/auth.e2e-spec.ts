import request from 'supertest';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { UsersService } from '../../src/users/users.service.js';
import { useTestDatabase } from '../integration/test-database.js';
import { createTestApp } from './create-test-app.js';

describe('Auth (e2e)', () => {
  let app: NestExpressApplication;
  const user = {
    email: 'ada@example.com',
    name: 'Ada',
    password: 'correct horse battery',
  };

  useTestDatabase();

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await app.get(UsersService).create(user);
  });

  const signIn = async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-in')
      .send({ email: user.email, password: user.password })
      .expect(200);

    return response.headers['set-cookie']!;
  };

  it('GET /api/auth/me without a cookie answers 401 unauthorized', async () => {
    const response = await request(app.getHttpServer()).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      code: 'unauthorized',
      message: 'Unauthorized',
    });
  });

  it('GET /api/auth/me with a session cookie answers the signed-in user', async () => {
    const cookie = await signIn();

    const me = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookie);

    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      id: expect.any(Number),
      email: user.email,
      name: user.name,
      created_at: expect.any(String),
      updated_at: expect.any(String),
    });
  });

  it('POST /api/auth/sign-out ends the session on the server', async () => {
    const cookie = await signIn();

    await request(app.getHttpServer())
      .post('/api/auth/sign-out')
      .set('Cookie', cookie)
      .expect(204);

    // Same cookie again: only a session deleted on the server makes this 401.
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookie)
      .expect(401);
  });

  it('POST /api/auth/sign-in with a wrong password answers 401 invalid_credentials', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-in')
      .send({ email: user.email, password: 'wrong password!' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      code: 'invalid_credentials',
      message: 'Invalid email or password.',
    });
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('POST /api/auth/sign-in with an invalid body answers 400 validation_failed', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-in')
      .send({ email: 'not-an-email' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      code: 'validation_failed',
      issues: expect.arrayContaining([
        expect.objectContaining({ path: 'email', message: 'invalid_email' }),
        expect.objectContaining({ path: 'password' }),
      ]),
    });
  });

  it('POST /api/auth/sign-in answers 429 too_many_requests on the 6th try for one account', async () => {
    // Its own account: the throttler counts in memory for the whole file, and the
    // tests above already spent attempts on ada@example.com.
    const attempt = () =>
      request(app.getHttpServer())
        .post('/api/auth/sign-in')
        .send({ email: 'grace@example.com', password: 'wrong password!' });

    for (let i = 0; i < 5; i++) {
      await attempt().expect(401);
    }

    const response = await attempt();

    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ code: 'too_many_requests' });
  });
});
