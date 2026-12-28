import type { Response } from 'express'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import type { AuthRequest } from '../middleware/auth.js'
import { createChatCompletion, type ChatMessage, type OpenAiTool } from '../utils/openai.js'
import { isNonEmpty } from '../utils/validation.js'

function mcpEndpoint(): URL {
  const port = process.env.PORT || '3000'
  return new URL(process.env.MCP_URL || `http://127.0.0.1:${port}/mcp`)
}

function toolText(content: unknown): string {
  if (!Array.isArray(content)) {
    return JSON.stringify(content)
  }

  return content
    .map((block) => {
      if (block && typeof block === 'object' && 'type' in block && block.type === 'text' && 'text' in block) {
        return String(block.text)
      }
      return JSON.stringify(block)
    })
    .join('\n')
}

export async function askDatabase(req: AuthRequest, res: Response): Promise<void> {
  const question = String(req.body.question ?? '').trim()
  if (!isNonEmpty(question)) {
    res.status(400).json({ error: 'Please enter a question about the vacation data.' })
    return
  }

  const client = new Client({ name: 'vacations-web', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(mcpEndpoint())

  try {
    await client.connect(transport)
    const { tools } = await client.listTools()

    const openAiTools: OpenAiTool[] = tools.map((tool) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema ?? { type: 'object', properties: {} },
      },
    }))

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content:
          'You answer questions about a vacation database. Use the MCP tools to read live data. Do not invent counts, prices, or destinations. If a question is unrelated to the database, say so briefly.',
      },
      { role: 'user', content: question },
    ]

    for (let step = 0; step < 6; step += 1) {
      const assistant = await createChatCompletion(messages, openAiTools)
      messages.push(assistant)

      const toolCalls = assistant.tool_calls ?? []
      if (toolCalls.length === 0) {
        res.json({ answer: assistant.content?.trim() || 'No answer was returned.' })
        return
      }

      for (const call of toolCalls) {
        let args: Record<string, unknown> = {}
        try {
          args = call.function.arguments ? (JSON.parse(call.function.arguments) as Record<string, unknown>) : {}
        } catch {
          args = {}
        }

        const result = await client.callTool({
          name: call.function.name,
          arguments: args,
        })

        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: toolText(result.content),
        })
      }
    }

    res.json({ answer: 'I could not finish answering that question. Please try a simpler query.' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to query the MCP server.'
    res.status(500).json({ error: message })
  } finally {
    try {
      await transport.terminateSession()
    } catch {
      // Session may already be closed.
    }
    try {
      await client.close()
    } catch {
      // Client may already be closed.
    }
  }
}
