'use client';

import { Suspense, useEffect, useRef, useState, useTransition } from 'react';
import { useChat } from '@ai-sdk/react';
import { ChevronDown } from 'lucide-react';
import { Loader2 } from "lucide-react"
import { Navigation } from '@/components/navigation';
import { useSearchParams } from 'next/navigation';
import AdminLogin from '@/components/admin-login';

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat();
  const endRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll when new messages arrive (works for streaming too)
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const ToolBlock = ({ partKey, label, json, autoClose }: {
    partKey: string
    label: string
    json: unknown
    autoClose: boolean
  }) => {
    const [open, setOpen] = useState(() => !autoClose)
    useEffect(() => {
      if (autoClose) setOpen(false) // collapse once text starts printing
    }, [autoClose])
    return (
      <div key={partKey} className="my-2 rounded border">
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className="w-full flex items-center justify-between text-xs px-2 py-1 bg-muted/30"
        >
          <span>{label}</span>
          <ChevronDown className={`h-3 w-3 transition ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <pre className="whitespace-pre-wrap text-xs p-2 overflow-auto">
            {JSON.stringify(json, null, 2)}
          </pre>
        )}
      </div>
    )
  }


  return (
    <>
    <Navigation />
    <Suspense fallback={null}>
      <AdminLogin />
    </Suspense>

    { 
      messages.length === 0 && status === 'ready' && (
        <div className="w-full max-w-md mx-auto px-4 pt-16 lg:pt-20 pb-8">
          <div className="w-full rounded-2xl border bg-muted/10 backdrop-blur p-6 shadow-sm">
            <h2 className="text-center text-2xl font-semibold tracking-tight">
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Welcome to my AI!
              </span>
            </h2>

            <p className="mt-3 text-center text-sm text-muted-foreground leading-relaxed">
              Ask about my background, skills, and projects. It uses a vector DB in RAG and only answers from verified info. <br /> Sample questions:
            </p>

            <div className="mt-5 grid gap-2 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary/80"></span>
                How many years of experience do you have?
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary/80"></span>
                What’s your favorite project you’ve worked on?
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary/80"></span>
                What are you great at?
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary/80"></span>
                What’s your experience with cloud?
              </div>
            </div>
          </div>
        </div>
      )
    }
    <div className="flex flex-col w-full max-w-md mx-auto px-4 pt-16 lg:pt-20">
      <div className="mb-12 space-y-4 pb-28">
        {messages.map((msg) => {
          const hasText = msg.parts.some(p => p.type === "text" && p.text?.trim())
          return (
            <div key={msg.id} className="whitespace-pre-wrap rounded-md border p-3">
              <div className="font-bold">{msg.role}</div>
              {msg.parts.map((part, i) => {
                const partKey = `${msg.id}-${(part as any).id ?? i}-${part.type}` // TODO - If I change to allow deletion/editing of messages, I need to update this key since it's an index
                switch (part.type) {
                  case "text":
                    return <p key={partKey}>{part.text}</p>
                  case "tool-addResource":
                  case "tool-getInformation":
                    return (
                      <ToolBlock
                        key={partKey}
                        partKey={partKey}
                        label={`${part.state === "output-available" ? "called" : "calling"} tool: ${part.type}`}
                        json={part}
                        autoClose={hasText}
                      />
                    )
                  default:
                    return null
                }
              })}
            </div>
          )
        })}

        {status !== 'ready' && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Thinking…</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!input.trim() || status !== 'ready') return
          sendMessage({ text: input })
          setInput('')
        }}
        className="fixed inset-x-0 bottom-0 z-50 bg-background/95 backdrop-blur px-4 pb-4 border-t"
      >
        <div className="mx-auto w-full max-w-md pt-4">
          <input
            className="w-full rounded-md border px-3 py-2 placeholder:text-white/70 disabled:[::placeholder]:text-white/40"
            value={input}
            onChange={(e) => setInput(e.currentTarget.value)}
            placeholder="Say something..."
            disabled={status !== 'ready'}
          />
        </div>
      </form>
    </div>
    </>
  );
}