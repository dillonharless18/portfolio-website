// What the chat's answering logic (answer.ts) needs from the outside world.
// The real implementations are in adapters.ts; tests pass fakes.

import type { LanguageModel } from 'ai';

export type KnowledgeMatch = { name: string; similarity: number };

export type ChatPorts = {
  // The model that writes the answers. The AI SDK's own interface is the port:
  // every provider (OpenAI, Anthropic, ...) implements it, and so does the SDK's test fake.
  model: LanguageModel;
  // Dillon's current resume as plain text.
  loadResume: () => Promise<string>;
  // The knowledge-base entries closest to a question, best match first.
  searchKnowledge: (question: string) => Promise<KnowledgeMatch[]>;
  // Adds an entry to the knowledge base and returns a line saying how it went.
  addKnowledge: (content: string) => Promise<string>;
};
