import { test } from "node:test"
import assert from "node:assert/strict"
import type { LanguageModelV2, LanguageModelV2CallOptions, LanguageModelV2StreamPart } from "@ai-sdk/provider"
import { simulateReadableStream, type UIMessage } from "ai"
import { answerChat, CHAT_UNAVAILABLE, MAX_OUTPUT_TOKENS } from "../lib/chat/answer"
import type { ChatPorts, KnowledgeMatch } from "../lib/chat/ports"

const RESUME = "Dillon Harless. Software engineer. Resume text for tests."
const QUESTION = "Where has Dillon worked?"
const ANSWER = "He has worked at several companies."
const SEARCH_QUESTION = "Where has Dillon Harless worked?"
const MATCH: KnowledgeMatch = { name: "Dillon led a small team at 7Factor.", similarity: 0.9 }
const PROVIDER_ERROR = "insufficient_quota: secret detail from the provider"

const USAGE = { inputTokens: 1, outputTokens: 1, totalTokens: 2 }

const asStream = (parts: LanguageModelV2StreamPart[]) => ({
  stream: simulateReadableStream({ chunks: [{ type: "stream-start" as const, warnings: [] }, ...parts] }),
})

const textAnswer = (text: string) =>
  asStream([
    { type: "text-start", id: "t1" },
    { type: "text-delta", id: "t1", delta: text },
    { type: "text-end", id: "t1" },
    { type: "finish", finishReason: "stop", usage: USAGE },
  ])

const searchCall = (question: string) =>
  asStream([
    { type: "tool-call", toolCallId: "c1", toolName: "getInformation", input: JSON.stringify({ question }) },
    { type: "finish", finishReason: "tool-calls", usage: USAGE },
  ])

type ModelReply = Awaited<ReturnType<LanguageModelV2["doStream"]>>

// A model that records what it was sent and replies with whatever `reply` returns.
// (The SDK ships a fake too, in "ai/test", but loading it needs the msw package.)
const fakeModel = (reply: () => ModelReply) => {
  const calls: LanguageModelV2CallOptions[] = []
  const model: LanguageModelV2 = {
    specificationVersion: "v2",
    provider: "fake",
    modelId: "fake-model",
    supportedUrls: {},
    doGenerate: async () => {
      throw new Error("the chat only streams")
    },
    doStream: async options => {
      calls.push(options)
      return reply()
    },
  }
  return { model, calls }
}

const question = (text: string): UIMessage[] => [{ id: "m1", role: "user", parts: [{ type: "text", text }] }]

// Fake ports: a resume that loads, a search that finds nothing, and a model that answers.
const fakePorts = (overrides: Partial<ChatPorts> = {}): ChatPorts => ({
  model: fakeModel(() => textAnswer(ANSWER)).model,
  loadResume: async () => RESUME,
  searchKnowledge: async () => [],
  addKnowledge: async () => "added",
  ...overrides,
})

const toolNames = (calls: LanguageModelV2CallOptions[]) => (calls[0].tools ?? []).map(t => t.name)

test("sends the resume to the model and streams its answer", async () => {
  const { model, calls } = fakeModel(() => textAnswer(ANSWER))

  const response = await answerChat({ messages: question(QUESTION), isAdmin: false }, fakePorts({ model }))

  assert.equal(response.status, 200)
  assert.ok((await response.text()).includes(ANSWER))
  const [system] = calls[0].prompt
  assert.equal(system.role, "system")
  assert.ok(String(system.content).includes(RESUME))
})

test("shows the outage message, not the provider's error, when the model fails", async t => {
  t.mock.method(console, "error", () => {})
  const { model } = fakeModel(() => {
    throw new Error(PROVIDER_ERROR)
  })

  const response = await answerChat({ messages: question(QUESTION), isAdmin: false }, fakePorts({ model }))
  const body = await response.text()

  assert.ok(body.includes(CHAT_UNAVAILABLE))
  assert.ok(!body.includes(PROVIDER_ERROR))
})

test("answers 503 without calling the model when the resume cannot be loaded", async t => {
  t.mock.method(console, "error", () => {})
  const { model, calls } = fakeModel(() => textAnswer(ANSWER))
  const loadResume = async (): Promise<string> => {
    throw new Error("no resume row")
  }

  const response = await answerChat({ messages: question(QUESTION), isAdmin: false }, fakePorts({ model, loadResume }))

  assert.equal(response.status, 503)
  assert.equal(await response.text(), CHAT_UNAVAILABLE)
  assert.equal(calls.length, 0)
})

test("passes the model's search to the knowledge base and the matches back to the model", async () => {
  const searched: string[] = []
  const searchKnowledge = async (asked: string) => {
    searched.push(asked)
    return [MATCH]
  }
  const replies = [searchCall(SEARCH_QUESTION), textAnswer(ANSWER)]
  const { model, calls } = fakeModel(() => replies.shift()!)

  const response = await answerChat(
    { messages: question(QUESTION), isAdmin: false },
    fakePorts({ model, searchKnowledge }),
  )
  await response.text()

  assert.deepEqual(searched, [SEARCH_QUESTION])
  assert.equal(calls.length, 2)
  assert.ok(JSON.stringify(calls[1].prompt).includes(MATCH.name))
})

test("gives visitors the search tool only and a capped answer length", async () => {
  const { model, calls } = fakeModel(() => textAnswer(ANSWER))

  const response = await answerChat({ messages: question(QUESTION), isAdmin: false }, fakePorts({ model }))
  await response.text()

  assert.deepEqual(toolNames(calls), ["getInformation"])
  assert.equal(calls[0].maxOutputTokens, MAX_OUTPUT_TOKENS)
})

test("gives admins the tool that adds knowledge and no answer cap", async () => {
  const { model, calls } = fakeModel(() => textAnswer(ANSWER))

  const response = await answerChat({ messages: question(QUESTION), isAdmin: true }, fakePorts({ model }))
  await response.text()

  assert.deepEqual(toolNames(calls).sort(), ["addResource", "getInformation"])
  assert.equal(calls[0].maxOutputTokens, undefined)
})
