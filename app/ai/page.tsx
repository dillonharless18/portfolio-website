'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useChat } from '@ai-sdk/react';
import { ChevronDown } from 'lucide-react';
import { Loader2 } from "lucide-react"
import { Navigation } from '@/components/navigation';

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
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      <div className="mb-12 space-y-4 pb-12">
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
        onSubmit={e => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput('');
        }}
      >
        <input
          className="fixed bottom-0 w-full max-w-md p-2 mb-8 border border-gray-300 rounded shadow-xl bg-white dark:bg-black dark:text-white"
          value={input}
          disabled={status !== 'ready'}
          placeholder="Say something..."
          onChange={e => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
    </>
  );
}