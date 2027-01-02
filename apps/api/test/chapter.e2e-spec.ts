import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { createApp } from './create-app';
import request from 'supertest';
import { chapter3 } from './e2e.test.constants';
import { closeApp } from './close-app';
import { createTestData } from './create-test-data';
import { cleanDb } from './clean-db';

describe('ChapterController (e2e)', () => {
  let app: INestApplication<App>;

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

  it('chapter updates order list /chapter/order (PUT) - SUCCESS', async () => {
    const agent = request.agent(app.getHttpServer());
    const { bookId, chapterIds } = await createTestData(app, agent);

    await agent
      .put('/chapter/order')
      .send({ chapters: chapterIds.toReversed() })
      .query({ bookId })
      .expect(204);

    await agent
      .get('/chapter')
      .query({ bookId })
      .expect(200)
      .then(({ body }: request.Response) => {
        expect(body[0]._id).toMatch(chapterIds[2]);
        expect(body[1]._id).toMatch(chapterIds[1]);
        expect(body[2]._id).toMatch(chapterIds[0]);
      });
  });

  it('deletes chapter and then created new one without conflict', async () => {
    const agent = request.agent(app.getHttpServer());
    const { bookId, chapterIds } = await createTestData(app, agent);

    await agent.delete('/chapter/' + chapterIds[0]).expect(204);

    await agent
      .post('/chapter')
      .send(chapter3(bookId))
      .expect(201)
      .then(({ body }: request.Response) => {
        expect(body).toBeDefined();
        expect(body.order).toBe(4);
      });
  });

  it('chapter/word count test ', async () => {
    const agent = request.agent(app.getHttpServer());
    const { bookId, chapterIds } = await createTestData(app, agent);

    await agent.delete('/chapter/' + chapterIds[0]).expect(204);

    await agent
      .get('/book/' + bookId)
      .expect(200)
      .then(({ body }: request.Response) => {
        expect(body.chapterCount).toBe(2);
        expect(body.wordCount).toBe(4);
      });
  });

  afterAll(async () => {
    await closeApp(app);
  });
});
