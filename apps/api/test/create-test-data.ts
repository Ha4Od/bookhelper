import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  book1,
  chapter1,
  chapter2,
  chapter3,
  user1,
} from './e2e.test.constants';

export async function createTestData(
  app: INestApplication,
  agent: request.Agent,
): Promise<{ bookId: string; chapterIds: string[] }> {
  let bookId1;
  let chapterId1;
  let chapterId2;
  let chapterId3;

  await request(app.getHttpServer())
    .post('/auth/register')
    .send(user1)
    .expect(201);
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

  const bookRes = await agent.post('/book').send(book1).expect(201);

  const chapter1Res = await agent
    .post('/chapter')
    .send(chapter1(bookRes.body._id))
    .expect(201);
  const chapter2Res = await agent
    .post('/chapter')
    .send(chapter2(bookRes.body._id))
    .expect(201);
  const chapter3Res = await agent
    .post('/chapter')
    .send(chapter3(bookRes.body._id))
    .expect(201);

  return {
    bookId: bookRes.body._id,
    chapterIds: [
      chapter1Res.body._id,
      chapter2Res.body._id,
      chapter3Res.body._id,
    ],
  };
}
