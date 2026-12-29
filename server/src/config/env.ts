import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  HOST: z.string().default('0.0.0.0'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  TZ: z.string().default('America/Sao_Paulo'),

  DATABASE_PATH: z.string().default('./data/floracare.db'),
  UPLOAD_DIR: z.string().default('./data/uploads'),
  PUBLIC_BASE_URL: z.string().optional().default(''),

  // Optional household PIN for shared access between the 2 phones
  APP_ACCESS_PIN: z.string().optional().default(''),

  // AI Vision & Botanical reasoning (free tier Gemini recommended)
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  OPENAI_API_KEY: z.string().optional().default(''),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),

  // Free Botanical APIs
  PLANTNET_API_KEY: z.string().optional().default(''),
  PERENUAL_API_KEY: z.string().optional().default(''),
  TREFLE_API_KEY: z.string().optional().default(''),

  // Push Notification Scheduler
  PUSH_CHECK_INTERVAL_MINUTES: z.coerce.number().int().min(1).max(1440).default(15),
  DEFAULT_REMINDER_HOUR: z.coerce.number().int().min(0).max(23).default(8),
  EXPO_ACCESS_TOKEN: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Erro na validação das variáveis de ambiente (.env):', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  resolvedDbPath: path.resolve(process.cwd(), parsed.data.DATABASE_PATH),
  resolvedUploadDir: path.resolve(process.cwd(), parsed.data.UPLOAD_DIR),
};

export function getActiveProviders() {
  return {
    localStructuredDb: true,
    iNaturalist: true, // Always free, no key needed
    gbif: true,        // Always free, no key needed
    plantNet: Boolean(env.PLANTNET_API_KEY.trim()),
    perenual: Boolean(env.PERENUAL_API_KEY.trim()),
    trefle: Boolean(env.TREFLE_API_KEY.trim()),
    gemini: Boolean(env.GEMINI_API_KEY.trim()),
    openai: Boolean(env.OPENAI_API_KEY.trim()),
    pinProtected: Boolean(env.APP_ACCESS_PIN.trim()),
  };
}
