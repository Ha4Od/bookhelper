import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { disconnect, Types } from 'mongoose';
import { user1, user2, book1, book2 } from './e2e.test.constants';
import { cleanDb } from './clean-db';
import { User } from '../src/user/user.schema';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  let userId1;
  let userId2;
  let bookId1;
  let bookId2;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    await cleanDb(app, User.name);
  });

  it('/auth/register 1 (POST)', async () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send(user1)
      .expect(201)
      .then(({ body }: request.Response) => {
        userId1 = body._id;
      });
  });

  it('/auth/register 2 (POST)', async () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send(user2)
      .expect(201)
      .then(({ body }: request.Response) => {
        userId2 = body._id;
      });
  });
  //
  // it('/login (POST)', () => {});
  //
  // it('/:id (DELETE)', async () => {});

  afterEach(async () => {
    await app.close();
    await disconnect();
  });
});
