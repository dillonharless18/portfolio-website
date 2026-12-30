'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { ChevronDown, Loader2, Send } from 'lucide-react';
import { Navigation } from '@/components/navigation';
import AdminLogin from '@/components/admin-login';
import { Button } from '@/components/ui/button';
import { site } from '@/lib/site';

// Each of these can be answered from the resume alone.
const SAMPLE_QUESTIONS = [
  'How many years of experience does Dillon have?',
  'Which AWS certifications does he hold?',
  'What did he build at AWS?',
  "What's his experience leading teams?",
];

const SPEAKER_LABELS: Record<string, string> = {
  user: 'You',
  assistant: "Dillon's AI",
};

type ToolPart = {
  type: string;
  state: string;
  input?: { question?: string; content?: string };
  output?: unknown;
};

type KnowledgeMatch = { name: string; similarity: number };

const isKnowledgeMatchList = (value: unknown): value is KnowledgeMatch[] =>
  Array.isArray(value) && value.every(match => typeof match?.name === 'string');

// Messages the chat API writes for visitors; anything else gets a generic apology.
const VISITOR_ERROR_PREFIXES = ['Too many questions', 'Please keep questions', 'That conversation is too long'];

// A limit the visitor hit (worth showing as written), as opposed to the AI being down.
const limitMessage = (error: Error) =>
  VISITOR_ERROR_PREFIXES.some(prefix => error.message.startsWith(prefix)) ? error.message : null;

function ToolActivity({ part }: { part: ToolPart }) {
  const isSaving = part.type === 'tool-addResource';
  const isDone = part.state === 'output-available';
  const hasFailed = part.state === 'output-error';
  const matches = isKnowledgeMatchList(part.output) ? part.output : [];

  let label = isSaving ? 'Saving to my knowledge base…' : 'Searching my knowledge base…';
  if (hasFailed) label = isSaving ? "Couldn't save to my knowledge base" : "Couldn't reach my knowledge base";
  if (isDone) {
    label = isSaving
      ? 'Saved to my knowledge base'
      : `Searched my knowledge base · ${matches.length} match${matches.length === 1 ? '' : 'es'}`;
  }

  return (
    <details className="group my-2 rounded-md border bg-muted/20 text-xs text-muted-foreground">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-1.5">
        <span className="flex items-center gap-2">
          {!isDone && !hasFailed && <Loader2 className="h-3 w-3 animate-spin" />}
          {label}
        </span>
        <ChevronDown className="h-3 w-3 transition group-open:rotate-180" />
      </summary>
      <div className="space-y-2 border-t px-3 py-2">
        {part.input?.question && <p>Looked up: “{part.input.question}”</p>}
        {part.input?.content && <p>Saved: “{part.input.content}”</p>}
        {matches.length > 0 && (
          <ul className="list-disc space-y-1 pl-4">
            {matches.map((match, index) => (
              <li key={index}>
                {match.name.trim()}
                {typeof match.similarity === 'number' && (
                  <span className="opacity-70"> ({Math.round(match.similarity * 100)}% match)</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {isDone && !isSaving && matches.length === 0 && <p>Nothing relevant there, so the answer comes from the resume.</p>}
      </div>
    </details>
  );
}

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, error } = useChat();
  const endRef = useRef<HTMLDivElement | null>(null);
  const isBusy = status === 'submitted' || status === 'streaming';

  // Auto-scroll when new messages arrive (works for streaming too)
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const ask = (question: string) => {
    if (!question.trim() || isBusy) return;
    sendMessage({ text: question });
    setInput('');
  };

  return (
    <>
      <Navigation />
      <Suspense fallback={null}>
        <AdminLogin />
      </Suspense>

      <main className="mx-auto flex w-full max-w-2xl flex-col px-4 pt-24 pb-36">
        {messages.length === 0 && (
          <div className="w-full rounded-2xl border bg-muted/10 backdrop-blur p-6 shadow-sm">
            <h1 className="text-center text-2xl font-semibold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Ask my AI about me
              </span>
            </h1>

            <p className="mt-3 text-center text-sm text-muted-foreground leading-relaxed">
              It answers from my resume and a knowledge base I maintain (RAG over a vector database), and it says
              so when it doesn't know. Try one of these:
            </p>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {SAMPLE_QUESTIONS.map(question => (
                <button
                  key={question}
                  type="button"
                  onClick={() => ask(question)}
                  disabled={isBusy}
                  className="rounded-lg border px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground disabled:opacity-50"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {messages.map(message => {
            const isVisitor = message.role === 'user';
            return (
              <div key={message.id} className={`flex ${isVisitor ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl border px-4 py-3 ${
                    isVisitor ? 'bg-primary/10' : 'bg-muted/10'
                  }`}
                >
                  <div className="mb-1 text-xs font-semibold text-muted-foreground">
                    {SPEAKER_LABELS[message.role] ?? message.role}
                  </div>
                  {message.parts.map((part, index) => {
                    const partKey = `${message.id}-${index}-${part.type}`;
                    if (part.type === 'text') return <p key={partKey}>{part.text}</p>;
                    if (part.type.startsWith('tool-')) return <ToolActivity key={partKey} part={part as ToolPart} />;
                    return null;
                  })}
                </div>
              </div>
            );
          })}

          {isBusy && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Thinking…</span>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
              {limitMessage(error) ?? (
                <>
                  Sorry, my AI isn't available right now. In the meantime, you can{' '}
                  <a href={site.resume.href} download={site.resume.fileName} className="underline">
                    download my resume
                  </a>{' '}
                  or{' '}
                  <a href="/#contact" className="underline">
                    get in touch
                  </a>
                  .
                </>
              )}
            </p>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={event => {
            event.preventDefault();
            ask(input);
          }}
          className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 px-4 pb-4 backdrop-blur"
        >
          <div className="mx-auto flex w-full max-w-2xl gap-2 pt-4">
            <input
              className="min-w-0 flex-1 rounded-md border bg-transparent px-3 py-2 placeholder:text-muted-foreground disabled:opacity-60"
              value={input}
              onChange={event => setInput(event.currentTarget.value)}
              placeholder="Ask about Dillon's experience, skills or projects…"
              aria-label="Your question"
              disabled={isBusy}
            />
            <Button type="submit" size="icon" disabled={isBusy || !input.trim()} aria-label="Send question">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </main>
    </>
  );
}
