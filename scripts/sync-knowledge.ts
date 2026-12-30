// Usage:
//   npm run knowledge:sync              apply the changes
//   npm run knowledge:sync -- --dry-run show what would change, write nothing
// Needs DATABASE_URL and OPENAI_API_KEY (.env.local is read when present).

import { readFile } from "node:fs/promises";
import { inArray, like, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { embeddings } from "@/lib/db/schema/embeddings";
import { resources } from "@/lib/db/schema/resources";
import { embedChunks } from "@/lib/ai/embedding";
import { chunkId, knowledgeEntries, planSync } from "@/lib/ai/knowledge-sync";
import { RESUME_PDF, readResumeText } from "./resume-text";

const KNOWLEDGE_FILE = "content/knowledge.md";
const DRY_RUN = process.argv.includes("--dry-run");
const INSERT_BATCH = 50;

const syncKnowledge = async () => {
  const resumeText = await readResumeText();
  const resume = { id: chunkId("resume", resumeText), content: resumeText };
  const entries = knowledgeEntries(await readFile(KNOWLEDGE_FILE, "utf8")).map((content) => ({
    id: chunkId("knowledge", content),
    content,
  }));
  console.log(`${RESUME_PDF}: ${resumeText.length} characters, ${KNOWLEDGE_FILE}: ${entries.length} entries`);

  const synced = await db
    .select({ id: resources.id })
    .from(resources)
    .where(or(like(resources.id, "resume:%"), like(resources.id, "knowledge:%")));
  const { toInsert, toDelete } = planSync(
    [resume, ...entries],
    synced.map((row) => row.id),
  );
  // The resume is read whole, never searched, so only entries get an embedding.
  const toEmbed = toInsert.filter((row) => row !== resume);
  console.log(`To add: ${toInsert.length}. To remove: ${toDelete.length}. Already in place: ${synced.length - toDelete.length}.`);

  if (DRY_RUN) {
    for (const chunk of toInsert) console.log(`+ ${chunk.id}  ${chunk.content.replaceAll("\n", " / ")}`);
    for (const id of toDelete) console.log(`- ${id}`);
    console.log("Dry run: nothing was written.");
    return;
  }

  const embedded = toEmbed.length > 0 ? await embedChunks(toEmbed.map((chunk) => chunk.content)) : [];

  await db.transaction(async (tx) => {
    if (toInsert.includes(resume)) await tx.insert(resources).values(resume);
    for (let start = 0; start < toEmbed.length; start += INSERT_BATCH) {
      const batch = toEmbed.slice(start, start + INSERT_BATCH);
      await tx.insert(resources).values(batch);
      await tx.insert(embeddings).values(
        batch.map((chunk, i) => ({
          resourceId: chunk.id,
          content: chunk.content,
          embedding: embedded[start + i].embedding,
        })),
      );
    }
    if (toDelete.length > 0) {
      await tx.delete(embeddings).where(inArray(embeddings.resourceId, toDelete));
      await tx.delete(resources).where(inArray(resources.id, toDelete));
    }
  });

  console.log(`✅ Knowledge base synced: ${toInsert.length} added, ${toDelete.length} removed.`);
};

syncKnowledge()
  .catch((err) => {
    console.error("❌ Knowledge sync failed; nothing was changed.");
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
