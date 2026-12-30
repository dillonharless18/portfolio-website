// The chat's answering logic: the prompt, the tools the model may call, and what a
// visitor sees when something fails. Everything it needs from outside arrives through
// ChatPorts, so it runs the same with the real model and database or with fakes.

import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from 'ai';
import z from 'zod';
import type { ChatPorts } from './ports';

// Sent to the browser when the chat cannot answer (the chat page recognises it).
export const CHAT_UNAVAILABLE = 'The AI is unavailable right now.';

// Caps the length of a visitor's answer, so the chat cannot be used to run up the model bill.
// Signed-in admins are exempt.
export const MAX_OUTPUT_TOKENS = 800;

// How many times the model may go back and forth with its tools for one question.
const MAX_STEPS = 5;

const systemPrompt = (resume: string) => `You are the AI assistant on Dillon Harless's portfolio site. Visitors, often recruiters and hiring managers, ask you about Dillon.

You have two sources of information about him:
1. His current resume, included below between <resume> tags. It is the most up-to-date source.
2. Your knowledge base, searched with the getInformation tool. It holds extra details that are not on the resume.

Check your knowledge base before answering any question, then answer from the resume and whatever the tool returned.
Search with a full question that names Dillon, not keywords: full sentences find better matches.
If the two sources disagree, trust the resume. If the knowledge base returns nothing or fails, answer from the resume alone.
Each knowledge-base entry is about the employer or project it names. Never credit work to a different employer than the entry names: a company can be both a former employer and a technology he used somewhere else.
Only respond to questions using information from these two sources.
Assume all the information available to you is about Dillon Harless, even if a piece of information doesn't mention his name.
If neither source has the answer, respond, "Sorry, I'm using Dillon's resume and a process called RAG to answer questions about him, and I can only answer questions that he has given me information about!"

Refer to Dillon in the third person. Keep answers short: a few sentences, or a short list when the question asks for several things.
Write plain text only, with no Markdown (no asterisks, pound signs or backticks); the page shows your text exactly as written.

<resume>
${resume}
</resume>`;

export type ChatRequest = { messages: UIMessage[]; isAdmin: boolean };

export const answerChat = async (
  { messages, isAdmin }: ChatRequest,
  ports: ChatPorts,
): Promise<Response> => {
  let resume: string;
  try {
    resume = await ports.loadResume();
  } catch (error) {
    console.error('chat error: could not load the resume:', error);
    return new Response(CHAT_UNAVAILABLE, { status: 503 });
  }

  const result = streamText({
    model: ports.model,
    system: systemPrompt(resume),
    messages: convertToModelMessages(messages),
    stopWhen: [stepCountIs(MAX_STEPS)],
    ...(!isAdmin && { maxOutputTokens: MAX_OUTPUT_TOKENS }),
    onError: ({ error }) => console.error('chat error:', error),
    tools: {
      ...(isAdmin && {
        addResource: tool({
          description: `add a resource to your knowledge base.
            If the user provides a random piece of knowledge about Dillon unprompted, use this tool without asking for confirmation.`,
          inputSchema: z.object({
            content: z
              .string()
              .describe('the content or resource to add to the knowledge base'),
          }),
          execute: async ({ content }) => ports.addKnowledge(content),
        })
      }),
      getInformation: tool({
        description: `search your knowledge base about Dillon; returns the most relevant entries.`,
        inputSchema: z.object({
          question: z.string().describe('the question to look up, as a full sentence that names Dillon'),
        }),
        execute: async ({ question }) => ports.searchKnowledge(question),
      }),
    },
  });

  // The real error is logged by onError above; visitors only see this text.
  return result.toUIMessageStreamResponse({ onError: () => CHAT_UNAVAILABLE });
};
