import { embed, embedMany } from 'ai';
import { openai } from '@ai-sdk/openai';
import { db } from '../db';
import { cosineDistance, desc, gt, sql } from 'drizzle-orm';
import { embeddings } from '../db/schema/embeddings';
import { generateChunks } from './chunks';

const embeddingModel = openai.embedding('text-embedding-ada-002');

// Search: how alike a chunk must be to the question, and how many chunks come back.
const MIN_SIMILARITY = 0.5;
const MAX_RESULTS = 8;

export const embedChunks = async (
  chunks: string[],
): Promise<Array<{ embedding: number[]; content: string }>> => {
  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: chunks,
  });
  return embeddings.map((e, i) => ({ content: chunks[i], embedding: e }));
};

export const generateEmbeddings = async (value: string) => embedChunks(generateChunks(value));

export const generateEmbedding = async (value: string): Promise<number[]> => {
  const input = value.replaceAll('\\n', ' ');
  const { embedding } = await embed({
    model: embeddingModel,
    value: input,
  });
  return embedding;
};

export const findRelevantContent = async (userQuery: string) => {
  const userQueryEmbedded = await generateEmbedding(userQuery);
  const similarity = sql<number>`1 - (${cosineDistance(
    embeddings.embedding,
    userQueryEmbedded,
  )})`;
  const similarGuides = await db
    .select({ name: embeddings.content, similarity })
    .from(embeddings)
    .where(gt(similarity, MIN_SIMILARITY))
    .orderBy(t => desc(t.similarity))
    .limit(MAX_RESULTS);
  return similarGuides;
};