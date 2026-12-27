import { INestApplication } from '@nestjs/common';
import { disconnect } from 'mongoose';

export async function closeApp(app: INestApplication) {
  await app.close();
  await disconnect();
}
