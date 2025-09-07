import { OpenAI } from "openai";
import { env } from "@/config/env";

const usingOllama = (env.DEV_USE_OLLAMA || '').toLowerCase() === 'true'
const openai = new OpenAI({
  baseURL: usingOllama ? (env.OLLAMA_BASE_URL || 'http://localhost:11434/v1') : 'https://openrouter.ai/api/v1',
  apiKey: usingOllama ? 'ollama' : env.OPENROUTER_API_KEY,
})



export async function POST(request: Request) {
  type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }
  const body = await request.json().catch(() => ({})) as { 
    message?: string; 
    messages?: ChatMessage[]; 
    forceModel?: string;
  }
  const inputMessage = body?.message ?? ''
  const inputMessages: ChatMessage[] = Array.isArray(body?.messages) && body.messages.length > 0
    ? body.messages
    : [{ role: 'user', content: inputMessage }]

  // Select model via router prompt or use forced model
  try {
    let model = 'deepseek/deepseek-chat-v3.1:free'
    
    if (body?.forceModel) {
      // Use manually selected model
      model = body.forceModel
    } else {
      // Deterministic router (no LLM call): pick by simple rules
      const q = inputMessage.toLowerCase()
      if (q.includes('css') || q.includes('react') || q.includes('tailwind')) model = 'qwen/qwen2.5-coder-32b:free'
      else if (q.includes('algorithm') || q.includes('dsa')) model = 'mistralai/mistral-large-2411:free'
      else if (q.includes('backend') || q.includes('sql') || q.includes('api')) model = 'meta-llama/llama-3.1-70b-instruct:free'
      else model = 'openchat/openchat-3.5:free'
    }

    // robust attempt with backoff + model fallbacks
    const candidateModels: string[] = usingOllama
      ? [ 'llama3.2:latest', 'mistral:latest' ]
      : [ model, 'openchat/openchat-3.5:free', 'mistralai/mistral-7b-instruct:free' ]

    const uniqueModels = Array.from(new Set(candidateModels)).filter(Boolean)

    const tryOnce = async (m: string) => {
      return openai.chat.completions.create({ model: m, messages: inputMessages })
    }

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

    let lastError: unknown = null
    for (const m of uniqueModels) {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const res = await tryOnce(m)
          const assistant = res.choices?.[0]?.message?.content ?? 'Okay.'
          return new Response(JSON.stringify({ message: assistant, model: m }), {
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (e: any) {
          lastError = e
          const status = e?.status || e?.code
          const msg: string = e?.message || ''
          // skip invalid model quickly
          if (String(msg).includes('No endpoints found') || String(msg).includes('not a valid model')) {
            break
          }
          // rate limit/backoff
          if (status === 429 || String(msg).includes('Rate limit')) {
            await sleep(250 * (attempt + 1))
            continue
          }
          // transient server errors → small backoff
          if (status >= 500) {
            await sleep(200 * (attempt + 1))
            continue
          }
          break
        }
      }
    }

    // Final friendly response instead of 500
    return new Response(JSON.stringify({
      message: 'I’m ready to help, but services are busy. Please resend or try a shorter version.',
      model: model
    }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to process request', 
        details: error instanceof Error ? error.message : String(error) 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

async function llmRouter(message: string) {
  const systemPrompt = `
You are an expert in selecting the best LLM for a given task. Choose based on:
- Price (prefer cheaper/free when sufficient)
- Latency
- Accuracy
- Availability
- Model Compatibility
- Security & Privacy

Available LLMs (OpenRouter slugs) with features and best use cases:

- openai/gpt-oss-20b:free
  - Description: Open-weight 21B (MoE; ~3.6B active) Apache-2.0. Good deployability, Harmony-format responses, supports function calling/tools.
  - Context window: 131,072
  - Price: Free
  - Best for: General coding + utility tasks where cost matters.

- anthropic/claude-sonnet-4
  - Description: Improved coding/reasoning precision vs Sonnet 3.7; SOTA SWE-bench (72.7%); reliable instruction following; efficient.
  - Context window: Not publicly specified
  - Price: Paid / subscription-based
  - Best for: High-quality reasoning, complex coding tasks, reliability-sensitive flows.

- deepseek/deepseek-chat-v3-0324:free
  - Description: Large hybrid reasoning MoE (671B total, 37B active). "Thinking"/"non-thinking" modes; strong for tool use and code.
  - Context window: ~128k (class docs vary)
  - Price: Free
  - Best for: Coding generation + reasoning (good frontend/dev chat fallback).

- deepseek/deepseek-r1:free
  - Description: Strong step-by-step reasoning; good backend logic and deliberate planning.
  - Price: Free
  - Best for: Backend tasks, API/database logic, reasoning-first coding.

- qwen/qwen2.5-coder-32b:free
  - Description: Coding-specialized; solid for JavaScript/HTML/CSS and debugging.
  - Price: Free
  - Best for: Frontend UI/React/CSS help, code fixes.

- meta-llama/llama-3.1-70b-instruct:free
  - Description: Good balance of reasoning and coding for Python/Node backends.
  - Price: Free
  - Best for: Backend coding with balanced reasoning quality.

- mistralai/mistral-large-2411:free
  - Description: Sharp reasoning; structured algorithmic solutions.
  - Price: Free
  - Best for: DSA/algorithms/problem solving.

- meta-llama/llama-4-maverick:free
  - Description: High-capacity multimodal MoE (400B total, 17B active, 128 experts). Strong image reasoning; assistant-tuned.
  - Context window: Up to ~1M theoretical (commonly 128k practical)
  - Price: Free
  - Best for: Algorithmic breakdowns, math-heavy coding tasks.

- qwen/qwen3-235b-a22b:free
  - Description: 235B MoE (22B active). Strong multilingual writing, instruction-following, tool-calling.
  - Context window: up to ~131k (via scaling)
  - Price: Free
  - Best for: Language/grammar/general Q&A, multilingual assistance.

- microsoft/wizardlm-2-8x22b:free
  - Description: Microsoft's WizardLM model; good for instruction following and reasoning.
  - Price: Free
  - Best for: General Q&A, instruction following, summarization.

- google/gemma-2-9b-it:free
  - Description: Google's Gemma model; efficient for text generation and analysis.
  - Price: Free
  - Best for: Text analysis, summarization, general conversation.

Output ONLY JSON of the form: {"model": "<model_name>"}
`

  try {
    const response = await openai.chat.completions.create({
      model: "deepseek/deepseek-chat-v3.1:free",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    })
    return response.choices[0].message.content
  } catch (error) {
    console.error('Router selection error:', error)
    return '{"model": "deepseek/deepseek-chat-v3.1:free"}'
  }
}

