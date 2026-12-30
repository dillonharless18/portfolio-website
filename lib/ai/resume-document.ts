// The chat reads Dillon's resume from the database, where `npm run knowledge:sync`
// stores the text of the resume PDF as a single row (id "resume:…").

import { like } from 'drizzle-orm';
import { db } from '../db';
import { resources } from '../db/schema/resources';

// How long a server instance reuses the resume before reading it again.
const CACHE_MS = 5 * 60 * 1000;

let cached: { text: string; loadedAt: number } | undefined;

export const loadResume = async (): Promise<string> => {
  if (cached && Date.now() - cached.loadedAt < CACHE_MS) return cached.text;

  const [row] = await db
    .select({ content: resources.content })
    .from(resources)
    .where(like(resources.id, 'resume:%'))
    .limit(1);
  if (!row) throw new Error('No resume in the database. Run `npm run knowledge:sync`.');

  cached = { text: row.content, loadedAt: Date.now() };
  return row.content;
};
