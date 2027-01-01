import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText, type ModelMessage } from 'ai';
import { AIProvider } from '../types/chat';
import { getApiKey } from './keyStorage';

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

export class AIClientError extends Error {
  code: 'MISSING_API_KEY' | 'REQUEST_FAILED';

  constructor(message: string, code: 'MISSING_API_KEY' | 'REQUEST_FAILED') {
    super(message);
    this.name = 'AIClientError';
    this.code = code;
  }
}

function sanitizeErrorMessage(err: unknown, rawApiKey?: string): string {
  let message = err instanceof Error ? err.message : String(err);

  if (rawApiKey && rawApiKey.length >= 4) {
    message = message.split(rawApiKey).join('[REDACTED_KEY]');
  }

  return message
    .replace(/sk-[a-zA-Z0-9_-]+/g, '[REDACTED_KEY]')
    .replace(/gsk_[a-zA-Z0-9_-]+/g, '[REDACTED_KEY]')
    .replace(/AIza[a-zA-Z0-9_-]+/g, '[REDACTED_KEY]')
    .replace(/Bearer\s+[a-zA-Z0-9._-]+/gi, 'Bearer [REDACTED_KEY]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED_KEY]')
    .replace(/(x-api-key['"]?\s*[:=]\s*['"]?)[^\s"',;]+/gi, '$1[REDACTED_KEY]');
}

function createModelInstance(
  provider: AIProvider,
  modelId: string,
  apiKey: string
) {
  switch (provider) {
    case 'google':
      return createGoogleGenerativeAI({ apiKey })(modelId);
    case 'groq':
      return createOpenAI({ apiKey, baseURL: GROQ_BASE_URL }).chat(modelId);
    case 'openrouter':
      return createOpenAI({ apiKey, baseURL: OPENROUTER_BASE_URL }).chat(modelId);
    default: {
      const exhaustiveCheck: never = provider;
      throw new Error(`Provider tidak didukung: ${String(exhaustiveCheck)}`);
    }
  }
}

export async function sendPromptToAI(
  provider: AIProvider,
  modelId: string,
  messages: ModelMessage[]
): Promise<string> {
  const apiKey = await getApiKey(provider);
  if (!apiKey) {
    throw new AIClientError(
      `API Key untuk ${provider.toUpperCase()} belum diatur. Buka menu API Keys terlebih dahulu.`,
      'MISSING_API_KEY'
    );
  }

  try {
    const modelInstance = createModelInstance(provider, modelId, apiKey);
    const { text } = await generateText({
      model: modelInstance,
      messages,
    });
    return text.trim() || '(Model tidak mengembalikan teks.)';
  } catch (error) {
    const safeMessage = sanitizeErrorMessage(error, apiKey);
    console.warn(`[AI Request Failed - ${provider}]:`, safeMessage);
    throw new AIClientError(safeMessage, 'REQUEST_FAILED');
  }
}