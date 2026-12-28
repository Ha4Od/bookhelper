import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { createApp } from './create-app';
import { closeApp } from './close-app';
import {
  book1,
  chapter1,
  character1,
  user1,
  user2,
  user4,
} from './e2e.test.constants';
import { Model } from 'mongoose';
import { Chapter } from '../src/chapter/chapter.schema';
import { getModelToken } from '@nestjs/mongoose';
import { Character } from '../src/character/character.schema';
import { cleanDb } from './clean-db';
import { createTestData } from './create-test-data';

describe('BookController (e2e)', () => {
  let app: INestApplication<App>;

  let bookId1: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await createApp(app);
  });

  beforeEach(async () => {
    await cleanDb(app);
  });

  it('/book (GET)', () => {
    return request(app.getHttpServer())
      .get('/book/' + bookId1)
      .expect(401);
  });

  it('book wrong user - FAIL', async () => {
    const agent = request.agent(app.getHttpServer());
    const { bookId, userId } = await createTestData(app, agent);

    const agent2 = request.agent(app.getHttpServer());

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(user4)
      .expect(201);

    await agent2
      .post('/auth/login')
      .send({
        email: user4.email,
        password: user4.password,
      })
      .expect(200)
      .then(({ body }: request.Response) => {
        expect(body).toBeDefined();
      });

    await agent2.get(`/book/` + bookId).expect(404);

    await agent2
      .patch(`/book/` + bookId)
      .send({ title: 'BookTitle' })
      .expect(404);

    await agent2.delete(`/book/` + bookId).expect(404);

    await agent
      .get(`/book/` + bookId)
      .expect(200)
      .then(({ body }: request.Response) => {
        expect(body).toBeDefined();
        expect(body._id).toBe(bookId);
        expect(body.userId).toBe(userId);
        expect(body.title).toBe(book1.title);
      });
  });

  it('/book/:id (DELETE)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(user1)
      .expect(201);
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

    await agent
      .post('/book')
      .send(book1)
      .expect(201)
      .then(({ body }: request.Response) => {
        expect(body).toBeDefined();
        bookId1 = body._id;
      });
    await agent.post('/chapter').send(chapter1(bookId1)).expect(201);
    await agent.post('/character').send(character1(bookId1)).expect(201);
    await agent.delete('/book/' + bookId1).expect(204);

    const chapterModel = app.get<Model<Chapter>>(getModelToken(Chapter.name));
    expect(await chapterModel.countDocuments()).toBe(0);

    const characterModel = app.get<Model<Character>>(
      getModelToken(Character.name),
    );
    expect(await characterModel.countDocuments()).toBe(0);
  });

  afterAll(async () => {
    await closeApp(app);
  });
});
