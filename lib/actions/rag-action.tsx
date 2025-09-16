'use server'

import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export async function askAI(question: string) {
  // This runs on the server (Vercel's infrastructure)
  const { text } = await generateText({
    model: openai('gpt-4'),
    prompt: `Answer this question about Dillon: ${question}`,
    // Add your RAG logic here
  })
  
  return text
}