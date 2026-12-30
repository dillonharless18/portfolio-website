import { createResource } from '@/lib/actions/resources';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, tool, UIMessage, stepCountIs } from 'ai';
import z from 'zod';
import { findRelevantContent } from '@/lib/ai/embedding';
import { loadResume } from '@/lib/ai/resume-document';
import { ADMIN_COOKIE, isAdminSession } from '@/lib/admin-session';
import { createRateLimiter } from '@/lib/rate-limit';
import { cookies } from "next/headers"


// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// Limits for visitors, so the chat cannot be used to run up the model bill.
// Signed-in admins are exempt (they paste long facts into the knowledge base).
const QUESTIONS_PER_WINDOW = 20;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_MESSAGES_PER_REQUEST = 40;
const MAX_CHARS_PER_USER_MESSAGE = 2000;
const MAX_REQUEST_CHARS = 200_000;
const MAX_OUTPUT_TOKENS = 800;

// Sent to the browser when the model call fails (the chat page recognises it).
const CHAT_UNAVAILABLE = 'The AI is unavailable right now.';

const checkRateLimit = createRateLimiter({ limit: QUESTIONS_PER_WINDOW, windowMs: WINDOW_MS });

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

const textLength = (message: UIMessage) =>
  message.parts.reduce((total, part) => total + (part.type === 'text' ? part.text.length : 0), 0);

const isMessageList = (value: unknown): value is UIMessage[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every(message => typeof message?.role === 'string' && Array.isArray(message?.parts));

const clientAddress = (req: Request) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

export async function POST(req: Request) {
  const isAdmin = isAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);

  const body = await req.text();
  if (!isAdmin && body.length > MAX_REQUEST_CHARS) {
    return new Response('That conversation is too long. Please refresh the page and start a new one.', { status: 413 });
  }

  let messages: unknown;
  try {
    messages = JSON.parse(body).messages;
  } catch {
    return new Response('Invalid request.', { status: 400 });
  }
  if (!isMessageList(messages)) {
    return new Response('Invalid request.', { status: 400 });
  }

  if (!isAdmin) {
    if (messages.length > MAX_MESSAGES_PER_REQUEST) {
      return new Response('That conversation is too long. Please refresh the page and start a new one.', { status: 413 });
    }
    const hasOversizedQuestion = messages.some(
      message => message.role === 'user' && textLength(message) > MAX_CHARS_PER_USER_MESSAGE,
    );
    if (hasOversizedQuestion) {
      return new Response(`Please keep questions under ${MAX_CHARS_PER_USER_MESSAGE} characters.`, { status: 413 });
    }

    const rateLimit = checkRateLimit(clientAddress(req));
    if (!rateLimit.allowed) {
      const minutes = Math.ceil(rateLimit.retryAfterSeconds / 60);
      return new Response(
        `Too many questions in a short time. Please try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`,
        { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
      );
    }
  }

  let resume: string;
  try {
    resume = await loadResume();
  } catch (error) {
    console.error('chat error: could not load the resume from the database:', error);
    return new Response(CHAT_UNAVAILABLE, { status: 503 });
  }

  const result = streamText({
    model: openai('gpt-4o'),
    system: systemPrompt(resume),
    messages: convertToModelMessages(messages),
    stopWhen: [stepCountIs(5)],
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
          execute: async ({ content }) => createResource({ content }),
        })
      }),
      getInformation: tool({
        description: `search your knowledge base about Dillon; returns the most relevant entries.`,
        inputSchema: z.object({
          question: z.string().describe('the question to look up, as a full sentence that names Dillon'),
        }),
        execute: async ({ question }) => findRelevantContent(question),
      }),
    },
  });

  // The real error is logged by onError above; visitors only see this text.
  return result.toUIMessageStreamResponse({ onError: () => CHAT_UNAVAILABLE });
}
