// The real implementations of the chat's ports. This is the one place that names the
// model provider and the database-backed sources; to answer with a different model,
// change `model` here.

import { openai } from '@ai-sdk/openai';
import { createResource } from '@/lib/actions/resources';
import { findRelevantContent } from '@/lib/ai/embedding';
import { loadResume } from '@/lib/ai/resume-document';
import type { ChatPorts } from './ports';

export const productionPorts: ChatPorts = {
  model: openai('gpt-4o'),
  loadResume,
  searchKnowledge: findRelevantContent,
  addKnowledge: content => createResource({ content }),
};
