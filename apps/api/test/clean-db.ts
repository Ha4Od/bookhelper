import {
  ConflictException,
  ForbiddenException,
  INestApplication,
} from '@nestjs/common';
import { User } from '../src/user/user.schema';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Book } from '../src/book/book.schema';
import { Chapter } from '../src/chapter/chapter.schema';
import { Character } from '../src/character/character.schema';

export async function cleanDb(app: INestApplication, modelName: string) {
  if (process.env.MONGODB_URI !== 'mongodb://localhost:27017/bookhelper-test') {
    return new ForbiddenException('This is not test DB');
  }
  switch (modelName) {
    case 'User':
      const userModel = app.get<Model<User>>(getModelToken(User.name));
      await userModel.deleteMany({});
      break;

    case 'Chapter':
      const chapterModel = app.get<Model<Chapter>>(getModelToken(Chapter.name));
      await chapterModel.deleteMany({});
      break;

    case 'Book':
      const bookModel = app.get<Model<Book>>(getModelToken(Book.name));
      await bookModel.deleteMany({});
      break;

    case 'Character':
      const charachterModel = app.get<Model<Character>>(
        getModelToken(Character.name),
      );
      await charachterModel.deleteMany({});
      break;

    default:
      throw new ConflictException('Wrong model name');
  }
}
