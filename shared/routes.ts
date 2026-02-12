import { z } from 'zod';
import { insertScoreConfigSchema, insertRecordSchema, insertAppSettingsSchema, scoreConfigs, records, appSettings } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  configs: {
    list: {
      method: 'GET' as const,
      path: '/api/configs' as const,
      responses: {
        200: z.array(z.custom<typeof scoreConfigs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/configs' as const,
      input: insertScoreConfigSchema,
      responses: {
        201: z.custom<typeof scoreConfigs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/configs/:id' as const,
      input: insertScoreConfigSchema.partial(),
      responses: {
        200: z.custom<typeof scoreConfigs.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/configs/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  records: {
    list: {
      method: 'GET' as const,
      path: '/api/records' as const,
      responses: {
        200: z.array(z.custom<typeof records.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/records' as const,
      input: insertRecordSchema,
      responses: {
        201: z.custom<typeof records.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/records/:id' as const,
      responses: {
        204: z.void(),
      },
    },
  },
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings' as const,
      responses: {
        200: z.custom<typeof appSettings.$inferSelect>(),
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/settings' as const,
      input: insertAppSettingsSchema,
      responses: {
        200: z.custom<typeof appSettings.$inferSelect>(),
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
