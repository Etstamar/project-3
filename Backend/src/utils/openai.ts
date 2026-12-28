interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | null
  tool_call_id?: string
  tool_calls?: ToolCall[]
}

interface ToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

interface OpenAiTool {
  type: 'function'
  function: {
    name: string
    description?: string
    parameters?: unknown
  }
}

interface ChatCompletionResponse {
  choices?: {
    message?: ChatMessage
  }[]
  error?: { message?: string }
}

export function getOpenAiKey(): string {
  const key = process.env.OPENAI_API_KEY
  if (!key) {
    throw new Error('OPENAI_API_KEY is not set.')
  }
  return key
}

export async function createChatCompletion(
  messages: ChatMessage[],
  tools?: OpenAiTool[]
): Promise<ChatMessage> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getOpenAiKey()}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      tools,
      temperature: 0.4,
    }),
  })

  const data = (await response.json()) as ChatCompletionResponse
  if (!response.ok) {
    throw new Error(data.error?.message || `OpenAI request failed (${response.status}).`)
  }

  const message = data.choices?.[0]?.message
  if (!message) {
    throw new Error('OpenAI returned an empty response.')
  }

  return message
}

export type { ChatMessage, OpenAiTool, ToolCall }
