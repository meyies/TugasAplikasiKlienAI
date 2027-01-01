import * as SecureStore from 'expo-secure-store';
import { AIProvider } from '../types/chat';

function getStorageKey(provider: AIProvider): string {
  return `api_key_${provider}`;
}

export async function saveApiKey(provider: AIProvider, key: string): Promise<void> {
  const cleaned = key.trim();
  if (!cleaned) {
    throw new Error('API Key tidak boleh kosong.');
  }
  await SecureStore.setItemAsync(getStorageKey(provider), cleaned);
}

export async function getApiKey(provider: AIProvider): Promise<string | null> {
  return await SecureStore.getItemAsync(getStorageKey(provider));
}

export async function hasApiKey(provider: AIProvider): Promise<boolean> {
  const value = await getApiKey(provider);
  return Boolean(value && value.trim().length > 0);
}

export async function deleteApiKey(provider: AIProvider): Promise<void> {
  await SecureStore.deleteItemAsync(getStorageKey(provider));
}