// components/chat.tsx
'use client'

import { askAI } from '@/lib/actions/rag-action'

export function ChatComponent() {
  const handleSubmit = async (question: string) => {
    // This calls the server action directly
    const response = await askAI(question)
    // Update UI with response
  }
}