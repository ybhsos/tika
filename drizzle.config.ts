import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// Next.js 규칙: .env.local → .env 순서로 로드 (나중 호출은 기존 값 덮어쓰지 않음)
config({ path: '.env.local' });
config();

export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? '',
  },
});
