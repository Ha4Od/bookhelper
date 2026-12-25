import { ChapterService } from './chapter.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Chapter } from './chapter.schema';
import { BookService } from '../book/book.service';
import { Types } from 'mongoose';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('ChapterService', () => {
  let service: ChapterService;

  const chapterIds: string[] = [
    new Types.ObjectId().toHexString(),
    new Types.ObjectId().toHexString(),
    new Types.ObjectId().toHexString(),
  ];
  const bookId: string = new Types.ObjectId().toHexString();
  const userId: string = new Types.ObjectId().toHexString();

  const chapterModelMock = {
    find: jest.fn(),
    bulkWrite: jest.fn(),
  };

  const bookServiceMock = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
  });

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        ChapterService,
        {
          useValue: chapterModelMock,
          provide: getModelToken(Chapter.name),
        },
        { useValue: bookServiceMock, provide: BookService },
      ],
    }).compile();

    service = moduleRef.get<ChapterService>(ChapterService);
  });

  it('is created', () => {
    expect(service).toBeDefined();
  });

  it('throws 404 when the book is not found', async () => {
    bookServiceMock.findById.mockRejectedValue(new NotFoundException());

    await expect(
      service.updateChaptersOrder(chapterIds, bookId, userId),
    ).rejects.toThrow(NotFoundException);

    expect(chapterModelMock.bulkWrite).not.toHaveBeenCalled();
  });

  it('updates chapter order ', async () => {
    bookServiceMock.findById.mockReturnValue(true);

    chapterModelMock.find.mockReturnValue({
      select: jest.fn().mockResolvedValue(
        chapterIds.map((chapter) => {
          return { id: chapter };
        }),
      ),
    });

    await service.updateChaptersOrder(chapterIds, bookId, userId);

    expect(chapterModelMock.bulkWrite).toHaveBeenCalledTimes(2);

    expect(chapterModelMock.find).toHaveBeenCalled();
    expect(chapterModelMock.bulkWrite).toHaveBeenNthCalledWith(1, [
      {
        updateOne: {
          filter: { _id: chapterIds[0], bookId },
          update: { order: -1 },
        },
      },
      {
        updateOne: {
          filter: { _id: chapterIds[1], bookId },
          update: { order: -2 },
        },
      },
      {
        updateOne: {
          filter: { _id: chapterIds[2], bookId },
          update: { order: -3 },
        },
      },
    ]);

    expect(chapterModelMock.bulkWrite).toHaveBeenNthCalledWith(2, [
      {
        updateOne: {
          filter: { _id: chapterIds[0], bookId },
          update: { order: 1 },
        },
      },
      {
        updateOne: {
          filter: { _id: chapterIds[1], bookId },
          update: { order: 2 },
        },
      },
      {
        updateOne: {
          filter: { _id: chapterIds[2], bookId },
          update: { order: 3 },
        },
      },
    ]);
  });

  it.each([
    ['one less list', [chapterIds[0], chapterIds[1]], ConflictException],
    [
      'one extra',
      [...chapterIds, new Types.ObjectId().toHexString()],
      ConflictException,
    ],
    [
      'one wrong one',
      [chapterIds[0], chapterIds[1], new Types.ObjectId().toHexString()],
      ConflictException,
    ],
  ])('wrong chapter list: %s', async (_name, numbers, expected) => {
    bookServiceMock.findById.mockReturnValue(true);

    chapterModelMock.find.mockReturnValue({
      select: jest.fn().mockResolvedValue(
        chapterIds.map((chapter) => {
          return { id: chapter };
        }),
      ),
    });
    ``;
    await expect(
      service.updateChaptersOrder(numbers, bookId, userId),
    ).rejects.toThrow(ConflictException);

    expect(chapterModelMock.bulkWrite).not.toHaveBeenCalled();
  });
});
