import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { AnyBulkWriteOperation, Model } from 'mongoose';
import { Chapter, ChapterDocument } from './chapter.schema';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { OnEvent } from '@nestjs/event-emitter';
import { BOOK_DELETED } from '../book/book.events';
import { toChapterDto } from './chapter.mapper';
import { ChapterDto, ChapterListItemDto } from '@bookhelper/shared';
import { UpdateChapterDto } from './dto/update-chapter.dto';
import { BookService } from '../book/book.service';
import type { MongoId } from '../common/mongo-id-type';
import { countWords } from '../common/word-count';
import { NOT_FOUND } from '../common/not-found-error';
import { toChapterFrontDto } from './chapter.list-item.mapper';
import { BookChaptersInfo } from '../book/book-chapters-info.type';
import { LIST_NOT_VALID } from '../common/not-valid-error';

@Injectable()
export class ChapterService {
  constructor(
    @InjectModel(Chapter.name)
    private readonly chapterModel: Model<ChapterDocument>,
    private readonly bookService: BookService,
  ) {}

  private async getChapterSumByBookId(
    bookId: MongoId,
  ): Promise<BookChaptersInfo> {
    const chapters = await this.chapterModel.aggregate<BookChaptersInfo>([
      { $match: { bookId: new mongoose.Types.ObjectId(bookId) } },
      {
        $group: {
          _id: null,
          wordCount: { $sum: '$wordCount' },
          chapterCount: { $sum: 1 },
        },
      },
      { $project: { _id: 0 } },
    ]);
    const response = {
      wordCount: 0,
      chapterCount: 0,
    };
    return chapters[0] ?? response;
  }

  private async updateBookCounts(bookId: MongoId): Promise<void> {
    await this.bookService.updateCounts(
      bookId,
      await this.getChapterSumByBookId(bookId),
    );
  }

  async create(dto: CreateChapterDto, userId: MongoId): Promise<ChapterDto> {
    const { title, bookId, text } = dto;
    await this.bookService.findById(dto.bookId, userId);
    const chapterOrders = await this.chapterModel
      .find({ bookId })
      .sort({ order: -1 })
      .select('order');
    let order;
    if (chapterOrders.length > 0) {
      order = chapterOrders[0].order + 1;
    } else {
      order = 1;
    }
    const chapter = toChapterDto(
      await this.chapterModel.create({
        title,
        bookId,
        text,
        order,
        wordCount: countWords(text ?? ''),
      }),
    );
    await this.updateBookCounts(bookId);
    return chapter;
  }

  async findByBookId(
    bookId: MongoId,
    userId: MongoId,
  ): Promise<ChapterListItemDto[]> {
    await this.bookService.findById(bookId, userId);
    const chapters = await this.chapterModel
      .find({ bookId })
      .sort({ order: 1 })
      .select('title bookId order wordCount');
    return chapters.map((chapter) => toChapterFrontDto(chapter));
  }

  async findById(id: MongoId, userId: MongoId): Promise<ChapterDto> {
    return toChapterDto(await this.getChapterDocument(id, userId));
  }

  private async getChapterDocument(
    id: MongoId,
    userId: MongoId,
  ): Promise<ChapterDocument> {
    const chapter = await this.chapterModel
      .findById(id)
      .orFail(new NotFoundException(NOT_FOUND));
    await this.bookService.findById(chapter.bookId, userId);
    return chapter;
  }

  async update(
    id: MongoId,
    dto: UpdateChapterDto,
    userId: MongoId,
  ): Promise<ChapterDto> {
    const chapter = await this.getChapterDocument(id, userId);
    const { title, text } = dto;
    let wordCount: number | undefined;
    if (text !== undefined) {
      wordCount = countWords(text);
    }

    const updatedChapter = toChapterDto(
      await this.chapterModel
        .findByIdAndUpdate(
          id,
          {
            title,
            text,
            wordCount: wordCount,
          },
          {
            returnDocument: 'after',
            runValidators: true,
          },
        )
        .orFail(new NotFoundException(NOT_FOUND)),
    );
    if (wordCount !== undefined) {
      await this.updateBookCounts(chapter.bookId);
    }
    return updatedChapter;
  }

  async delete(id: MongoId, userId: MongoId): Promise<void> {
    const chapter = await this.getChapterDocument(id, userId);
    await this.chapterModel
      .findByIdAndDelete(id)
      .orFail(new NotFoundException(NOT_FOUND));
    await this.updateBookCounts(chapter.bookId);
  }

  private getOperationUpdate(
    chapterIds: MongoId[],
    bookId: MongoId,
    multiplier: number,
  ): AnyBulkWriteOperation<Chapter>[] {
    return chapterIds.map((chapterId, index) => ({
      updateOne: {
        filter: { _id: chapterId, bookId: bookId },
        update: { order: (index + 1) * multiplier },
      },
    }));
  }

  async updateChaptersOrder(
    chapterIds: string[],
    bookId: MongoId,
    userId: MongoId,
  ): Promise<void> {
    await this.bookService.findById(bookId, userId);
    const chapters = await this.chapterModel.find({ bookId }).select('_id');
    const chapterRes: string[] = chapters.map((chapter) => {
      return chapter.id;
    });
    if (chapters.length !== chapterIds.length) {
      throw new ConflictException(LIST_NOT_VALID);
    }
    chapterRes.forEach((chapterId) => {
      if (!chapterIds.includes(chapterId)) {
        throw new ConflictException(LIST_NOT_VALID);
      }
    });

    await this.chapterModel.bulkWrite(
      this.getOperationUpdate(chapterIds, bookId, -1),
    );

    await this.chapterModel.bulkWrite(
      this.getOperationUpdate(chapterIds, bookId, 1),
    );
  }

  @OnEvent(BOOK_DELETED, { suppressErrors: false })
  async onBookDeleted(bookId: MongoId): Promise<void> {
    await this.chapterModel.deleteMany({ bookId });
  }
}
