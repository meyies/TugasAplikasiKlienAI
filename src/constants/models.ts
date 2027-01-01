import { AIProvider } from '../types/chat';

export interface ModelOption {
  id: string;
  label: string;
  provider: AIProvider;
}

export interface ProviderMeta {
  provider: AIProvider;
  name: string;
  placeholder: string;
  hint: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', provider: 'google' },
  { id: 'openai/gpt-oss-120b', label: 'Groq GPT-OSS 120B', provider: 'groq' },
  { id: 'openrouter/free', label: 'OpenRouter Free', provider: 'openrouter' },
  // Alternatif model gratis lain jika ingin ditambahkan:
  // { id: 'openai/gpt-oss-20b', label: 'Groq GPT-OSS 20B', provider: 'groq' },
  // { id: 'google/gemma-4-26b-a4b-it:free', label: 'Gemma 4 26B (Free)', provider: 'openrouter' },
];

export const PROVIDER_META: ProviderMeta[] = [
  {
    provider: 'google',
    name: 'Google (Gemini)',
    placeholder: 'AIza...',
    hint: 'Gratis (free tier) — buat key di aistudio.google.com',
  },
  {
    provider: 'groq',
    name: 'GroqCloud (Free Plan)',
    placeholder: 'gsk_...',
    hint: 'Gratis tanpa kartu — buat key di console.groq.com/keys',
  },
  {
    provider: 'openrouter',
    name: 'OpenRouter (Free Router)',
    placeholder: 'sk-or-...',
    hint: 'Gratis 50 req/hari tanpa kartu — buat key di openrouter.ai',
  },
];

export function getModelLabel(modelId: string): string {
  return AVAILABLE_MODELS.find((m) => m.id === modelId)?.label ?? modelId;
}