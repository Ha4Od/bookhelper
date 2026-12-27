import { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';

export async function createApp(app: INestApplication) {
  app.use(cookieParser());
  await app.init();
}
