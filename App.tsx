import structuredClone from '@ungap/structured-clone';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createThread, getThreads, initDatabase } from './src/db/database';
import ChatScreen from './src/screens/ChatScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Pasang polyfill hanya jika runtime belum punya structuredClone native
if (typeof globalThis.structuredClone !== 'function') {
  (globalThis as unknown as { structuredClone: typeof structuredClone }).structuredClone =
    structuredClone;
}

export default function App() {
  const [screen, setScreen] = useState<'chat' | 'settings'>('chat');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    try {
      initDatabase();
      const existing = getThreads();
      if (existing.length > 0) {
        setActiveThreadId(existing[0].id);
      } else {
        setActiveThreadId(createThread().id);
      }
    } catch (err) {
      setInitError(
        err instanceof Error ? err.message : 'Gagal menyiapkan database lokal.'
      );
    }
  }, []);

  const handleNewThread = () => {
    const newThread = createThread();
    setActiveThreadId(newThread.id);
    setScreen('chat');
  };

  if (initError) {
    return (
      <SafeAreaProvider>
        <View style={styles.loader}>
          <Text style={styles.errorTitle}>Terjadi Kesalahan</Text>
          <Text style={styles.errorText}>{initError}</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  if (!activeThreadId) {
    return (
      <SafeAreaProvider>
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      {screen === 'chat' ? (
        <ChatScreen
          threadId={activeThreadId}
          onOpenSettings={() => setScreen('settings')}
          onNewThread={handleNewThread}
        />
      ) : (
        <SettingsScreen onBack={() => setScreen('chat')} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F9FAFB',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
  },
});