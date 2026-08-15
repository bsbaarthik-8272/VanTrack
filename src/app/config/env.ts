import Config from 'react-native-config';
import { z } from 'zod';

const appEnvironmentSchema = z.enum(['development', 'staging', 'production']);

const environmentConfigSchema = z.object({
  APP_ENV: appEnvironmentSchema,
  API_BASE_URL: z.string().trim().min(1, 'API_BASE_URL is required'),
});

const environmentConfig = environmentConfigSchema.safeParse({
  APP_ENV: Config.APP_ENV,
  API_BASE_URL: Config.API_BASE_URL,
});

if (!environmentConfig.success) {
  const errors = environmentConfig.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('\n');

  throw new Error(`Invalid application configuration:\n${errors}`);
}

export type AppEnvironment = z.infer<typeof appEnvironmentSchema>;

export interface AppConfig {
  environment: AppEnvironment;
  apiBaseUrl: string;
}

export const config: AppConfig = {
  environment: environmentConfig.data.APP_ENV,
  apiBaseUrl: environmentConfig.data.API_BASE_URL,
};
