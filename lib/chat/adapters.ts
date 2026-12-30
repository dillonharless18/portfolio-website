import { openai } from '@ai-sdk/openai';
import { createResource } from '@/lib/actions/resources';
import { findRelevantContent } from '@/lib/ai/embedding';
import { loadResume } from '@/lib/ai/resume-document';
import type { ChatPorts } from './ports';

const CHAT_MODEL = 'gpt-6-luna';

export const productionPorts: ChatPorts = {
  model: openai(CHAT_MODEL),
  loadResume,
  searchKnowledge: findRelevantContent,
  addKnowledge: content => createResource({ content }),
};
