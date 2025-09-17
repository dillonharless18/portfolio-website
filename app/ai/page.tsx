'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useChat } from '@ai-sdk/react';
import { ChevronDown } from 'lucide-react';

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage } = useChat();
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
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      <div className="mb-12 space-y-4 pb-12">
        {/* {messages.map(msg => (
          <div key={msg.id} className="whitespace-pre-wrap rounded-md border p-3">
            <div>
              <div className="font-bold">
                {msg.role}
              </div>
              {msg.parts.map((part, i) => {
                const partKey = `${msg.id}-${(part as any).id ?? i}-${part.type}` // TODO - If I change to allow deletion/editing of messages, I need to update this key since it's an index
                switch (part.type) {
                  case 'text':
                    return <p key={partKey}>{part.text}</p>;
                  case 'tool-addResource':
                  case 'tool-getInformation':
                    return (
                      <div key={`tool-${msg.id}-${i}`} className="my-2 rounded border p-2">
                        <div className="text-xs mb-1">
                          <strong>{part.state === 'output-available' ? 'called' : 'calling'} </strong>
                          <strong>tool:</strong> <i>{part.type}</i>
                        </div>
                        <pre className="whitespace-pre-wrap text-xs bg-muted/30 p-2 rounded overflow-auto">
                          {JSON.stringify(part, null, 2)}
                        </pre>
                      </div>
                    );
                }
              })}
            </div>
          </div>
        ))} */}
        {messages.map((m) => {
          const hasText = m.parts.some(p => p.type === "text" && p.text?.trim())
          return (
            <div key={m.id} className="whitespace-pre-wrap rounded-md border p-3">
              <div className="font-bold">{m.role}</div>
              {m.parts.map((part, i) => {
                const partKey = `${m.id}-${(part as any).id ?? i}-${part.type}` // TODO - If I change to allow deletion/editing of messages, I need to update this key since it's an index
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
          className="fixed bottom-0 w-full max-w-md p-2 mb-8 border border-gray-300 rounded shadow-xl"
          value={input}
          placeholder="Say something..."
          onChange={e => setInput(e.currentTarget.value)}
        />
      </form>
    </div>
  );
}