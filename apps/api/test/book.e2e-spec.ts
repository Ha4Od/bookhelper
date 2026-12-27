import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { disconnect, Types } from 'mongoose';
import { Book } from '../src/book/book.schema';
import { cleanDb } from './clean-db';

describe('BookController (e2e)', () => {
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
    await cleanDb(app, Book.name);
  });

  it('/book (GET)', () => {
    return request(app.getHttpServer())
      .get('/book/' + bookId1)
      .expect(401);
  });

  afterEach(async () => {
    await app.close();
    await disconnect();
  });
});
