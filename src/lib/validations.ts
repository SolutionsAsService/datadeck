import { z } from 'zod';
import { CATEGORIES, LIMITS } from './constants';

const metadata = z.record(z.string(), z.unknown()).nullable().optional().refine(
  (v) => v == null || new TextEncoder().encode(JSON.stringify(v)).length <= LIMITS.metadataBytes,
  { message: `Metadata must be at most ${LIMITS.metadataBytes} bytes of JSON` },
);

const fields = {
  name: z.string().trim().min(1, 'Name is required').max(LIMITS.name),
  category: z.enum(CATEGORIES, { message: 'Choose one of the listed categories' }),
  description: z.string().trim().max(LIMITS.description).nullable().optional(),
  metadata,
};

export const createRecordSchema = z.object(fields).strict();
export const updateRecordSchema = z.object({
  name: fields.name.optional(), category: fields.category.optional(),
  description: fields.description, metadata: fields.metadata,
}).strict().refine((v) => Object.keys(v).length > 0, { message: 'Send at least one field to update' });

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().max(100).optional().default(''),
  category: z.enum(CATEGORIES).optional().or(z.literal('').transform(() => undefined)),
  mine: z.enum(['1', 'true']).optional().transform((v) => v !== undefined),
  sort: z.enum(['created_desc', 'created_asc', 'name_asc', 'name_desc']).default('created_desc'),
});

export const uuidSchema = z.string().uuid();
export type CreateRecordInput = z.infer<typeof createRecordSchema>;

/** Parse the metadata textarea. Returns the object, null for blank, or an error message. */
export function parseMetadataText(text: string): { ok: true; value: Record<string, unknown> | null } | { ok: false; error: string } {
  const t = text.trim();
  if (!t) return { ok: true, value: null };
  try {
    const v = JSON.parse(t);
    if (v === null || typeof v !== 'object' || Array.isArray(v)) return { ok: false, error: 'Metadata must be a JSON object, like {"key": "value"}' };
    return { ok: true, value: v as Record<string, unknown> };
  } catch { return { ok: false, error: 'Metadata is not valid JSON' }; }
}
