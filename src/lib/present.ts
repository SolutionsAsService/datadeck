import type { RecordRow } from '@/db/schema';
import { canModify } from './auth';

/** What leaves the server: never the Clerk user id, only whether the caller may change the record. */
export function present(row: RecordRow, userId: string | null) {
  const { ownerId, ...rest } = row;
  return { ...rest, mine: canModify(ownerId, userId), owned: ownerId != null && ownerId === userId };
}
