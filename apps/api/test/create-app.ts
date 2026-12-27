import { INestApplication } from '@nestjs/common';
import { cleanDb } from './clean-db';
import cookieParser from 'cookie-parser';

export async function createApp(app: INestApplication) {
  await cleanDb(app);
  app.use(cookieParser());
  await app.init();
}
