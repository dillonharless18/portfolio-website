'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useChat } from '@ai-sdk/react';

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage } = useChat();
  const endRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll when new messages arrive (works for streaming too)
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      <div className="mb-12 space-y-4 pb-12">
        {messages.map(m => (
          <div key={m.id} className="whitespace-pre-wrap rounded-md border p-3">
            <div>
              <div className="font-bold">{m.role}</div>
              {m.parts.map(part => {
                switch (part.type) {
                  case 'text':
                    return <p>{part.text}</p>;
                  case 'tool-addResource':
                  case 'tool-getInformation':
                    return (
                      <p>
                        <strong>call{part.state === 'output-available' ? 'ed' : 'ing'}{' '}</strong>
                        <strong>tool:</strong> <i>{part.type}</i>
                        <pre className="my-4 bg-zinc-100 p-2 rounded-sm whitespace-pre-wrap">
                          {JSON.stringify(part.input, null, 2)}
                        </pre>
                      </p>
                    );
                }
              })}
            </div>
          </div>
        ))}
        {/* <div aria-hidden className="h-24" /> */}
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