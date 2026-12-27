import { ConflictException, INestApplication } from '@nestjs/common';
import { User } from '../src/user/user.schema';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Book } from '../src/book/book.schema';
import { Chapter } from '../src/chapter/chapter.schema';
import { Character } from '../src/character/character.schema';

export async function cleanDb(app: INestApplication) {
  if (process.env.MONGODB_URI !== 'mongodb://localhost:27017/bookhelper-test') {
    throw new Error('This is not test DB');
  }
  const userModel = app.get<Model<User>>(getModelToken(User.name));
  await userModel.deleteMany({});

  const chapterModel = app.get<Model<Chapter>>(getModelToken(Chapter.name));
  await chapterModel.deleteMany({});

  const bookModel = app.get<Model<Book>>(getModelToken(Book.name));
  await bookModel.deleteMany({});

  const charachterModel = app.get<Model<Character>>(
    getModelToken(Character.name),
  );
  await charachterModel.deleteMany({});
}
