// Rows the sync owns are recognised by their id ("resume:…", "knowledge:…").
// Rows added by hand through the admin chat have random ids and are never touched.

import { createHash } from "node:crypto";

export type ChunkSource = "resume" | "knowledge";
export type WantedChunk = { id: string; content: string };

const SOURCES: ChunkSource[] = ["resume", "knowledge"];
const ENTRY = /^-\s+(.*\S)\s*$/;

export const isSyncedId = (id: string) => SOURCES.some(source => id.startsWith(`${source}:`));

export const chunkId = (source: ChunkSource, content: string) =>
  `${source}:${createHash("sha256").update(content).digest("hex").slice(0, 16)}`;

export const knowledgeEntries = (file: string): string[] =>
  file
    .split("\n")
    .map(line => ENTRY.exec(line.trim())?.[1])
    .filter((entry): entry is string => entry !== undefined);

export const planSync = (wanted: WantedChunk[], existingIds: string[]) => {
  const existing = new Set(existingIds);
  const wantedById = new Map(wanted.map(chunk => [chunk.id, chunk]));

  return {
    toInsert: [...wantedById.values()].filter(chunk => !existing.has(chunk.id)),
    toDelete: existingIds.filter(id => isSyncedId(id) && !wantedById.has(id)),
  };
};
