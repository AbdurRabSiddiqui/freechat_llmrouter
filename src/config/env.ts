import { z } from "zod";
import { Logger } from "@/utils/logger";

const logger = new Logger("Config:Env");

// Schema for environment variables (non-fatal during build)
const envSchema = z.object({
  OPENROUTER_API_KEY: z.string().optional(),
  DEV_USE_OLLAMA: z.string().optional(),
  OLLAMA_BASE_URL: z.string().optional(),
});

// Function to validate environment variables
const validateEnv = () => {
  logger.info("Validating environment variables");
  const env = {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    DEV_USE_OLLAMA: process.env.DEV_USE_OLLAMA,
    OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL,
  };
  const parsed = envSchema.parse(env);
  // Warn (but do not throw) if key is missing when not explicitly using Ollama
  const usingOllama = (parsed.DEV_USE_OLLAMA || '').toLowerCase() === 'true'
  if (!usingOllama && !parsed.OPENROUTER_API_KEY) {
    logger.error("Invalid environment variables", { error: { missingVars: ["OPENROUTER_API_KEY"] } });
  }
  logger.info("Environment variables validated successfully");
  return parsed;
};

export const env = validateEnv();
