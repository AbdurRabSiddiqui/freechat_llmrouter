'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
// Card import removed as it's unused
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
// Removed lucide-react icons to avoid dev/HMR module issues

type Message = {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: string
  model?: string
}

const availableModels = [
    { value: 'auto', label: 'Choose the best model automatically', description: 'Let AI router select optimal model' },
  
    // Paid model (kept)
    //{ value: 'anthropic/claude-sonnet-4', label: 'Claude Sonnet 4', description: 'High-quality reasoning and complex coding' },
  
    // Verified free models
    { value: 'openai/gpt-oss-20b:free', label: 'GPT OSS 20B', description: 'Good for general coding and utility tasks' },
    { value: 'deepseek/deepseek-chat-v3-0324:free', label: 'DeepSeek Chat V3', description: 'Strong for tool use and code generation' },
    { value: 'deepseek/deepseek-r1:free', label: 'DeepSeek R1', description: 'Backend logic and reasoning-first coding' },
    { value: 'deepseek/deepseek-r1t-chimera:free', label: 'DeepSeek R1T Chimera', description: 'Specialized coding and reasoning tasks' },
    { value: 'qwen/qwen2.5-coder-32b:free', label: 'Qwen 2.5 Coder', description: 'Frontend UI/React/CSS specialized' },
    { value: 'qwen/qwen3-235b-a22b:free', label: 'Qwen 3 235B', description: 'Multilingual writing and instruction-following' },
    { value: 'meta-llama/llama-3.1-70b-instruct:free', label: 'Llama 3.1 70B', description: 'Balanced reasoning for Python/Node backends' },
    { value: 'meta-llama/llama-3.1-8b-instruct:free', label: 'Llama 3.1 8B', description: 'General purpose, faster than 70B' },
    { value: 'meta-llama/llama-4-maverick:free', label: 'Llama 4 Maverick', description: 'Math-heavy coding and algorithms' },
    { value: 'mistralai/mistral-large-2411:free', label: 'Mistral Large', description: 'Sharp reasoning and algorithmic solutions' },
    { value: 'mistralai/mistral-7b-instruct:free', label: 'Mistral 7B Instruct', description: 'Quick drafts and utilities' },
    { value: 'microsoft/wizardlm-2-8x22b:free', label: 'WizardLM 2', description: 'General Q&A and summarization' },
    { value: 'google/gemma-2-9b-it:free', label: 'Gemma 2 9B', description: 'Text analysis and conversation' },
    { value: 'google/gemma-2-7b-it:free', label: 'Gemma 2 7B', description: 'Fast, lightweight chat/instruction' },
    { value: 'nousresearch/hermes-2-pro-mistral:free', label: 'Hermes 2 Pro', description: 'Dialogue-focused, good reasoning' },
    { value: 'openchat/openchat-3.5:free', label: 'OpenChat 3.5', description: 'Balanced, very fast responses' },
  
    // Additional free models
   // { value: 'zai/glm-4.5-air:free', label: 'GLM 4.5 Air', description: 'Free open-weight model for general tasks' },
    //{ value: 'sonoma/sonoma-dusk-alpha:free', label: 'Sonoma Dusk Alpha', description: 'Lightweight reasoning and instruction' },
    //{ value: 'sonoma/sonoma-sky-alpha:free', label: 'Sonoma Sky Alpha', description: 'Free small model for fast responses' },
    //{ value: 'moonshotai/kimi-k2-0905:free', label: 'Kimi K2 0905', description: 'Lightweight instruction-following tasks' },
    //{ value: 'bytedance/seed:free', label: 'Seed', description: 'General purpose, fast and lightweight' }
  ]
  

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Welcome to FROT(FRee bOT)! I\'m your intelligent AI assistant powered by multiple free cutting-edge LLMs. I can automatically select the optimal model for each query, or you can choose a specific model from the dropdown below. Ask me anything - from coding help to creative writing, analysis, or general questions!',
      role: 'assistant',
      timestamp: '2024-01-01T00:00:00.000Z',
      model: 'deepseek/deepseek-chat-v3.1:free'
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState<string>('auto')
  const [currentModel, setCurrentModel] = useState<string>('deepseek/deepseek-chat-v3.1:free')
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // removed hydration flag to avoid SSR/CSR diffs

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: 'user',
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const requestBody: { message: string; messages: Array<{ role: Message['role']; content: string }>; forceModel?: string } = {
        message: input.trim(),
        messages: [...messages, userMessage].map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      }

      // Add manual model selection if not auto
      if (selectedModel !== 'auto') {
        requestBody.forceModel = selectedModel
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.message || 'Sorry, I could not generate a response.',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        model: data.model
      }

      setMessages(prev => [...prev, assistantMessage])
      // Update current model - use the returned model or the selected model
      const actualModel = data.model || (selectedModel !== 'auto' ? selectedModel : currentModel)
      setCurrentModel(actualModel)
    } catch (error) {
      console.error('Chat error:', error)

      // If user manually selected a model, do not run client-side fallbacks
      if (selectedModel !== 'auto') {
        const fallbackMessage: Message = {
          id: (Date.now() + 3).toString(),
          content: 'The selected model is unavailable right now. Please try again or choose another model.',
          role: 'assistant',
          timestamp: new Date().toISOString(),
          model: selectedModel
        }
        setMessages(prev => [...prev, fallbackMessage])
        setCurrentModel(selectedModel)
        return
      }

      // Auto mode: try simple client-side fallbacks
      const fallbackModels: string[] = [
        'openchat/openchat-3.5:free',
        'mistralai/mistral-7b-instruct:free',
        'meta-llama/llama-3.1-8b-instruct:free',
        'google/gemma-2-7b-it:free'
      ]

      for (const fm of fallbackModels) {
        try {
          const retryBody: { message: string; messages: Array<{ role: Message['role']; content: string }>; forceModel: string } = {
            message: userMessage.content,
            messages: [...messages, userMessage].map(msg => ({ role: msg.role, content: msg.content })),
            forceModel: fm
          }
          const retryRes = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(retryBody)
          })
          if (!retryRes.ok) throw new Error('Retry failed')
          const retryData = await retryRes.json()
          const assistantMessage: Message = {
            id: (Date.now() + 2).toString(),
            content: retryData.message || 'Okay.',
            role: 'assistant',
            timestamp: new Date().toISOString(),
            model: retryData.model || fm
          }
          setMessages(prev => [...prev, assistantMessage])
          setCurrentModel(retryData.model || fm)
          return
        } catch {
          // Try next fallback
        }
      }

      // Final guaranteed response stub
      const fallbackMessage: Message = {
        id: (Date.now() + 3).toString(),
        content: 'I’m ready to help. Please resend your message or try a shorter version—services were briefly busy.',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        model: currentModel
      }
      setMessages(prev => [...prev, fallbackMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const formatModelName = (model: string) => {
    // Provide stable fallback for hydration consistency
    const safeModel = model || 'default'
    const parts = safeModel.split('/')
    const modelName = parts[parts.length - 1]
    return modelName.replace(':free', '').replace(/-/g, ' ').toUpperCase()
  }

  const getModelColor = (model: string) => {
    // Provide stable fallback for hydration consistency
    const safeModel = model || 'default'
    if (safeModel.includes('gpt')) return 'bg-gradient-to-r from-emerald-500 to-green-500'
    if (safeModel.includes('claude')) return 'bg-gradient-to-r from-purple-500 to-violet-500'
    if (safeModel.includes('deepseek')) return 'bg-gradient-to-r from-blue-500 to-cyan-500'
    if (safeModel.includes('llama')) return 'bg-gradient-to-r from-orange-500 to-red-500'
    if (safeModel.includes('qwen')) return 'bg-gradient-to-r from-pink-500 to-rose-500'
    if (safeModel.includes('mistral')) return 'bg-gradient-to-r from-red-500 to-pink-500'
    if (safeModel.includes('gemma')) return 'bg-gradient-to-r from-yellow-500 to-orange-500'
    // Stable fallback that matches server and client
    return 'bg-gradient-to-r from-gray-700 to-gray-900'
  }

  return (
    <div className="flex flex-col h-screen w-full bg-gradient-to-br from-black via-gray-900 to-purple-900/20">
      {/* Header - Always stable */}
      <header className="flex-shrink-0 border-b border-purple-500/20 bg-gradient-to-r from-black/80 to-purple-900/40 backdrop-blur-sm">
        <div className="p-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-purple-600 bg-clip-text text-transparent">
                FROT
              </h1>
            </div>
            <p className="text-purple-200/80 mb-2 text-base">
              Intelligent LLM Router - AI automatically selects the best free model
            </p>
            
            {/* Current Model Badge */}
            <Badge 
              variant="secondary" 
              className={`${getModelColor(currentModel)} text-white font-medium px-4 py-2 text-sm shadow-lg border border-white/10`}
            >
              <span className="mr-2">chat</span>
              Current Model: {formatModelName(currentModel)}
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Chat Area - Always stable */}
      <main className="flex-1 overflow-hidden bg-black/20">
        <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-4 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <Avatar className="h-10 w-10 mt-1 ring-2 ring-purple-500/30">
                        <AvatarFallback className="bg-gradient-to-br from-purple-600 to-purple-800 text-white">
                          AI
                        </AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div className={`max-w-[75%] ${message.role === 'user' ? 'order-1' : ''}`}>
                      <div className={`p-4 rounded-2xl shadow-lg ${
                        message.role === 'user' 
                          ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white ml-auto border border-blue-500/20' 
                          : 'bg-gradient-to-br from-gray-800 to-gray-900 text-gray-100 border border-purple-500/20'
                      }`}>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                      </div>
                      
                    <div className={`flex items-center gap-2 mt-2 text-xs ${
                      message.role === 'user' ? 'justify-end text-purple-300' : 'justify-start text-purple-400'
                    }`}>
                      {message.id !== '1' && (
                        <span>{new Date(message.timestamp).toLocaleTimeString()}</span>
                      )}
                        {message.role === 'assistant' && message.model && (
                          <Badge 
                            variant="outline" 
                            className={`text-xs px-2 py-1 ${getModelColor(message.model)} border-white/20 text-white`}
                          >
                            {formatModelName(message.model)}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {message.role === 'user' && (
                      <Avatar className="h-10 w-10 mt-1 order-2 ring-2 ring-blue-500/30">
                        <AvatarFallback className="bg-gradient-to-br from-blue-600 to-blue-800 text-white text-xs font-semibold">
                          U
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex gap-4 justify-start">
                    <Avatar className="h-10 w-10 mt-1 ring-2 ring-purple-500/30">
                      <AvatarFallback className="bg-gradient-to-br from-purple-600 to-purple-800 text-white">
                        AI
                      </AvatarFallback>
                    </Avatar>
                    <div className="p-4 rounded-2xl shadow-lg bg-gradient-to-br from-gray-800 to-gray-900 border border-purple-500/20 max-w-[75%]">
                      <div className="flex items-center gap-3">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                          <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                        </div>
                        <span className="text-sm text-purple-300">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
          </div>
        </ScrollArea>
      </main>

      {/* Footer - Always stable */}
      <footer id="chat-footer" className="flex-shrink-0 border-t border-purple-500/20 bg-gradient-to-r from-black/90 to-purple-900/30 backdrop-blur-sm">
        {/* Input Form */}
        <div className="p-4">
          <form onSubmit={handleSubmit} className="flex gap-3 max-w-4xl mx-auto">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
              className="min-h-[48px] max-h-[96px] resize-none flex-1 bg-gray-900/80 border-purple-500/30 text-white placeholder:text-purple-300/60 focus:border-purple-400 focus:ring-purple-400/20 rounded-xl"
              disabled={isLoading}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="h-[48px] w-[48px] bg-gradient-to-br from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 border border-purple-500/20 shadow-lg rounded-xl transition-all duration-200 hover:shadow-purple-500/25"
              disabled={isLoading || !input.trim()}
            >
              <span className="text-sm font-semibold">Send</span>
            </Button>
          </form>
        </div>

        {/* Model Selector */}
        <div className="border-t border-purple-500/30 bg-gradient-to-r from-purple-900/40 to-purple-800/30 p-3">
          <div className="max-w-4xl mx-auto">
            <div className="max-w-md mx-auto">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-purple-700 text-[10px]">🤖</span>
                <span className="text-sm text-purple-200 font-medium">Choose Model:</span>
              </div>
              <p className="text-xs text-purple-300 mb-1">DEBUG: Model selector should appear below this text</p>
              <select 
                value={selectedModel} 
                onChange={(e) => {
                  setSelectedModel(e.target.value)
                  // Update current model immediately when manually selected (except for auto)
                  if (e.target.value !== 'auto') {
                    setCurrentModel(e.target.value)
                  }
                }}
                className="w-full bg-gray-800 border-2 border-purple-500/50 text-white rounded-lg px-4 py-3 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 focus:outline-none shadow-lg"
              >
                {availableModels.map((model) => (
                  <option 
                    key={model.value} 
                    value={model.value}
                    className="bg-gray-900 text-white"
                    title={model.description}
                  >
                    {`${model.label} — ${model.description}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
