import { CreateChapterDto } from '../src/chapter/dto/create-chapter.dto';
import { CreateCharacterDto } from '../src/character/dto/create-character.dto';

export const user1 = {
  name: 'John',
  email: 'dummy@gmail.com',
  password: 'dummy123123',
  nickname: 'John',
};

export const user2 = {
  name: 'John2',
  email: 'dummy2@gmail.com',
  password: 'dummy',
  nickname: 'John2',
};

export const user3 = {
  name: 'John3',
  email: 'dummy@gmail.com',
  password: 'dummy123123',
  nickname: 'John3',
};

export const user4 = {
  name: 'John4',
  email: 'dummy4@gmail.com',
  password: 'dummy123123',
  nickname: 'John4',
};

export const book1 = {
  title: 'Book1',
};

export const book2 = {
  title: 'Book2',
};

export function chapter1(bookId: string): CreateChapterDto {
  return {
    title: 'Chapter1',
    bookId: bookId,
    text: 'Hello Chapter1 yeah',
  };
}
export function chapter2(bookId: string): CreateChapterDto {
  return {
    title: 'Chapter2',
    bookId: bookId,
    text: 'Hello Chapter2',
  };
}
export function chapter3(bookId: string): CreateChapterDto {
  return {
    title: 'Chapter3',
    bookId: bookId,
    text: 'Hello Chapter3',
  };
}

export function character1(bookId: string): CreateCharacterDto {
  return {
    name: 'Character1',
    bookId: bookId,
  };
}
