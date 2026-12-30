import type { LanguageModel } from 'ai';

export type KnowledgeMatch = { name: string; similarity: number };

export type ChatPorts = {
  // The AI SDK's own interface is the port: every provider implements it.
  model: LanguageModel;
  loadResume: () => Promise<string>;
  searchKnowledge: (question: string) => Promise<KnowledgeMatch[]>;
  addKnowledge: (content: string) => Promise<string>;
};
