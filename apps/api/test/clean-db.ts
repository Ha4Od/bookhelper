import { INestApplication } from '@nestjs/common';
import { User } from '../src/user/user.schema';
import { Connection, Model } from 'mongoose';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Book } from '../src/book/book.schema';
import { Chapter } from '../src/chapter/chapter.schema';
import { Character } from '../src/character/character.schema';

export async function cleanDb(app: INestApplication) {
  if (app.get<Connection>(getConnectionToken()).name !== 'bookhelper-test') {
    throw new Error('This is not test DB');
  }
  const userModel = app.get<Model<User>>(getModelToken(User.name));
  await userModel.deleteMany({});

  const chapterModel = app.get<Model<Chapter>>(getModelToken(Chapter.name));
  await chapterModel.deleteMany({});

  const bookModel = app.get<Model<Book>>(getModelToken(Book.name));
  await bookModel.deleteMany({});

  const characterModel = app.get<Model<Character>>(
    getModelToken(Character.name),
  );
  await characterModel.deleteMany({});
}
