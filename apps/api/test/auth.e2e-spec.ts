import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { user1, user2, user3 } from './e2e.test.constants';
import { createApp } from './create-app';
import { closeApp } from './close-app';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  let userId1;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await createApp(app);
  });

  it('/auth/register 2 (POST) - FAIL(400 Bad Request(short password)', async () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send(user2)
      .expect(400);
  });

  it('/auth/register 3 (POST) - FAIL(409 Conflict(email 2. time))', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(user1)
      .expect(201);
    return request(app.getHttpServer())
      .post('/auth/register')
      .send(user3)
      .expect(409);
  });

  it('/login (POST) - SUCCESS', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(user1)
      .expect(201)
      .then(({ body }: request.Response) => {
        userId1 = body._id;
      });

    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send({
        email: user1.email,
        password: user1.password,
      })
      .expect(200)
      .then(({ body }: request.Response) => {
        expect(body).toBeDefined();
      });

    await agent.get('/book').expect(200);
  });

  afterAll(async () => {
    await closeApp(app);
  });
});
