# LLM Router

An intelligent LLM routing system built with Next.js that automatically selects the best language model for your queries based on task type, context, and model capabilities. Features dynamic fallback strategies and integrates with OpenRouter for multi-model access.

## 🚀 Features

### Intelligent Model Selection

- **Smart Routing**: Automatically detects query type (frontend, backend, algorithms, reasoning) and selects optimal models
- **Dynamic Fallbacks**: Multi-tier fallback system with task-specific, high-quality, and reliable model alternatives
- **Context-Aware**: Analyzes query content to match with specialized models (React/CSS → Qwen Coder, DSA → Mistral Large, etc.)

### Model Support

- **OpenRouter Integration**: Access to 15+ free and premium models including DeepSeek, Qwen, Llama, Mistral, and more
- **Fallback Resilience**: Automatic retry logic with exponential backoff and model switching

## 🎯 Purpose

This project primarily showcases engineering skills across Next.js App Router, React Server Components, TypeScript, and modern UI with Shadcn. It highlights practical LLM engineering: dynamic model routing, robust fallback strategies, resilient error handling, and clean API design.

### Modern Architecture

- **Next.js 15**: App Router with React Server Components
- **Type Safety**: Full TypeScript support with Zod validation
- **Modern UI**: Built with Shadcn UI components and Tailwind CSS
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Server Actions**: Efficient server-side data mutations

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com)
- **LLM Integration**: [OpenAI SDK](https://github.com/openai/openai-node) (compatible with OpenRouter)
- **Validation**: [Zod](https://zod.dev) for schema validation
- **Forms**: [React Hook Form](https://react-hook-form.com/)

## 📋 Prerequisites

- Node.js 18+
- npm, yarn, or pnpm
- OpenRouter API key

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd llm-router-1
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Required: OpenRouter API Key
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

#### Getting an OpenRouter API Key

1. Visit [OpenRouter.ai](https://openrouter.ai)
2. Sign up for an account
3. Navigate to the API Keys section
4. Generate a new API key
5. Add it to your `.env.local` file

### 4. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 🏗 Project Structure

```
src/
├── app/
│   ├── api/chat/
│   │   └── route.ts          # Main LLM routing API endpoint
│   ├── actions/
│   │   └── fetchData.ts      # Server actions for data fetching
│   ├── components/
│   │   └── TodoList.tsx      # Example todo list component
│   ├── client-chat.tsx       # Client-side chat interface
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
├── components/
│   ├── ChatInterface.tsx     # Main chat UI component
│   ├── ClientChat.tsx       # Client chat wrapper
│   └── ui/                  # Shadcn UI components
├── config/
│   └── env.ts               # Environment validation
├── hooks/
│   └── useToast.ts          # Toast notifications hook
├── lib/
│   └── utils.ts             # Utility functions
└── utils/
    └── logger.ts            # Logging utilities
```

## 🤖 Model Selection Logic

The system intelligently routes queries based on content analysis:

### Default Model

- **DeepSeek Chat v3.1**: High-quality general-purpose model

### Task-Specific Routing

- **Frontend/React/CSS**: `qwen/qwen2.5-coder-32b:free`
- **Algorithms/DSA**: `mistralai/mistral-large-2411:free`
- **Backend/API/SQL**: `meta-llama/llama-3.1-70b-instruct:free`
- **Reasoning/Logic**: `deepseek/deepseek-r1:free`

### Fallback Strategy

1. **Task-Specific Models**: Best suited for detected query type
2. **High-Quality Models**: Premium models with strong overall capabilities
3. **Reliable Fallbacks**: Fast, lightweight models for final fallback

### Supported Models

| Model                                    | Best For                 | Context Window |
| ---------------------------------------- | ------------------------ | -------------- |
| `deepseek/deepseek-chat-v3.1:free`       | General purpose, default | ~128k          |
| `qwen/qwen2.5-coder-32b:free`            | Frontend, React, CSS     | ~32k           |
| `mistralai/mistral-large-2411:free`      | Algorithms, reasoning    | ~128k          |
| `meta-llama/llama-3.1-70b-instruct:free` | Backend, APIs            | ~128k          |
| `deepseek/deepseek-r1:free`              | Step-by-step reasoning   | ~128k          |
| `openchat/openchat-3.5:free`             | Fast responses           | ~8k            |

### Models used by the router

The router may select among the following OpenRouter model slugs depending on the task and availability:

- `deepseek/deepseek-chat-v3.1:free` (default)
- `qwen/qwen2.5-coder-32b:free`
- `mistralai/mistral-large-2411:free`
- `meta-llama/llama-3.1-70b-instruct:free`
- `deepseek/deepseek-r1:free`
- `qwen/qwen3-235b-a22b:free`
- `meta-llama/llama-4-maverick:free`
- `deepseek/deepseek-chat-v3-0324:free`
- `openai/gpt-oss-20b:free`
- `microsoft/wizardlm-2-8x22b:free`
- `openchat/openchat-3.5:free`
- `meta-llama/llama-3.1-8b-instruct:free`
- `google/gemma-2-7b-it:free`
- `nousresearch/hermes-2-pro-mistral:free`
- `mistralai/mistral-7b-instruct:free`

## 🔧 API Usage

### Chat Endpoint

```typescript
POST /api/chat

// Request body
{
  "message": "How do I implement a React component?",
  "messages": [...], // Optional: full conversation history
  "forceModel": "qwen/qwen2.5-coder-32b:free" // Optional: override model selection
}

// Response
{
  "message": "Here's how to implement a React component...",
  "model": "qwen/qwen2.5-coder-32b:free"
}
```

### Example Usage

```javascript
const response = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    message: "Explain binary search algorithm",
  }),
});

const data = await response.json();
console.log(data.message); // AI response
console.log(data.model); // Selected model
```

## 🛠 Development Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint

# Format code
npm run format
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms

The application can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- Render
- AWS Amplify
- Docker containers

Make sure to set the required environment variables in your deployment platform.

## 🔒 Environment Variables

| Variable             | Required | Description                                        |
| -------------------- | -------- | -------------------------------------------------- |
| `OPENROUTER_API_KEY` | Yes      | Your OpenRouter API key for accessing cloud models |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

## 🙏 Acknowledgments

- [OpenRouter](https://openrouter.ai) for providing access to multiple LLM providers
- [Ollama](https://ollama.ai) for local model deployment
- [Shadcn](https://ui.shadcn.com/) for the beautiful UI components
- [Vercel](https://vercel.com) for the hosting platform
