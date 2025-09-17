import { createResource } from '@/lib/actions/resources';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, tool, UIMessage, stepCountIs } from 'ai';
import z from 'zod';
import { findRelevantContent } from '@/lib/ai/embedding';
import { cookies } from "next/headers"


// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  console.log('Received request');
  const { messages }: { messages: UIMessage[] } = await req.json();
  const isAdmin = (await cookies()).get("ai-admin")?.value === "1"


  const result = streamText({
    model: openai('gpt-4o'),
    system: `You are a helpful assistant. Check your knowledge base before answering any questions.
    Only respond to questions using information from tool calls.
    Assume all the information available to you is about Dillon Harless, even if a piece of information doesn't mention his name.
    If no relevant information is found in the tool calls, respond, "Sorry, I'm using a process called 
    RAG to to answer questions about Dillon, and I can only answer questions that he has given me information about! "`,
    messages: convertToModelMessages(messages),
    stopWhen: [stepCountIs(5)],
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
        description: `get information from your knowledge base to answer questions.`,
        inputSchema: z.object({
          question: z.string().describe('the users question'),
        }),
        execute: async ({ question }) => findRelevantContent(question),
      }),
    },
  });

  console.log(result);

  return result.toUIMessageStreamResponse();
}