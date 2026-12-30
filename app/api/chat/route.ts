import { UIMessage } from 'ai';
import { answerChat } from '@/lib/chat/answer';
import { productionPorts } from '@/lib/chat/adapters';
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

const CONVERSATION_TOO_LONG = 'That conversation is too long. Please refresh the page and start a new one.';

const checkRateLimit = createRateLimiter({ limit: QUESTIONS_PER_WINDOW, windowMs: WINDOW_MS });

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
    return new Response(CONVERSATION_TOO_LONG, { status: 413 });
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
      return new Response(CONVERSATION_TOO_LONG, { status: 413 });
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

  return answerChat({ messages, isAdmin }, productionPorts);
}
