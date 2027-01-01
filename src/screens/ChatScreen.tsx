import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ModelMessage } from 'ai';
import MarkdownMessage from '../components/MarkdownMessage';
import { AVAILABLE_MODELS, getModelLabel } from '../constants/models';
import { getMessagesByThread, saveMessage } from '../db/database';
import { AIClientError, sendPromptToAI } from '../services/aiClient';
import { Message } from '../types/chat';

interface ChatScreenProps {
  threadId: string;
  onOpenSettings: () => void;
  onNewThread: () => void;
}

function makeMessageId(suffix: 'user' | 'ai'): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${suffix}`;
}

export default function ChatScreen({
  threadId,
  onOpenSettings,
  onNewThread,
}: ChatScreenProps) {
  const [selectedModel, setSelectedModel] = useState(AVAILABLE_MODELS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    const history = getMessagesByThread(threadId);
    setMessages(history);
    setInputText('');
  }, [threadId]);

  const handleSend = async () => {
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: makeMessageId('user'),
      threadId,
      role: 'user',
      content: trimmed,
      model: selectedModel.id,
      createdAt: Date.now(),
    };

    saveMessage(userMsg);
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const contextPayload: ModelMessage[] = updatedMessages
        .filter(
          (m): m is Message & { role: 'user' | 'assistant' } =>
            m.role === 'user' || m.role === 'assistant'
        )
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const replyText = await sendPromptToAI(
        selectedModel.provider,
        selectedModel.id,
        contextPayload
      );

      const aiMsg: Message = {
        id: makeMessageId('ai'),
        threadId,
        role: 'assistant',
        content: replyText,
        model: selectedModel.id,
        createdAt: Date.now(),
      };

      saveMessage(aiMsg);
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      if (error instanceof AIClientError && error.code === 'MISSING_API_KEY') {
        Alert.alert('API Key Belum Diatur', error.message, [
          { text: 'Nanti', style: 'cancel' },
          { text: 'Atur API Key', onPress: onOpenSettings },
        ]);
      } else {
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'Terjadi kesalahan saat menghubungi AI.';
        Alert.alert('Gagal Mengirim', errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';

    return (
      <View
        style={[
          styles.bubbleContainer,
          isUser ? styles.userContainer : styles.aiContainer,
        ]}
      >
        {!isUser && (
          <Text style={styles.modelBadge}>{getModelLabel(item.model)}</Text>
        )}
        <View
          style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}
        >
          {isUser ? (
            <Text style={[styles.messageText, styles.userText]}>
              {item.content}
            </Text>
          ) : (
            <MarkdownMessage content={item.content} />
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Multi-Model AI</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerBtn} onPress={onNewThread}>
              <Text style={styles.headerBtnText}>+ Baru</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerBtn} onPress={onOpenSettings}>
              <Text style={styles.headerBtnText}>API Keys</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.modelSelector}>
          {AVAILABLE_MODELS.map((model) => {
            const isSelected = model.id === selectedModel.id;
            return (
              <TouchableOpacity
                key={model.id}
                onPress={() => setSelectedModel(model)}
                style={[styles.modelPill, isSelected && styles.modelPillActive]}
              >
                <Text
                  style={[
                    styles.modelPillText,
                    isSelected && styles.modelPillTextActive,
                  ]}
                >
                  {model.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                Pilih model di atas dan mulai percakapan.
              </Text>
            </View>
          }
        />

        {isLoading && (
          <View style={styles.loadingBar}>
            <ActivityIndicator size="small" color="#2563EB" />
            <Text style={styles.loadingText}>
              {selectedModel.label} sedang berpikir...
            </Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={`Tanya ${selectedModel.label}...`}
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={4000}
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
          >
            <Text style={styles.sendButtonText}>Kirim</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerBtnText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  modelSelector: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  modelPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modelPillActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  modelPillText: { fontSize: 12, fontWeight: '600', color: '#4B5563' },
  modelPillTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingBottom: 24, flexGrow: 1 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  bubbleContainer: { marginBottom: 14 },
  userContainer: { alignSelf: 'flex-end', maxWidth: '82%' },
  aiContainer: { alignSelf: 'flex-start', maxWidth: '94%', width: '94%' },
  modelBadge: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    flexShrink: 1,
  },
  userBubble: { backgroundColor: '#2563EB', borderBottomRightRadius: 4 },
  aiBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: { fontSize: 15, lineHeight: 21 },
  userText: { color: '#FFFFFF' },
  loadingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  loadingText: { fontSize: 13, color: '#6B7280' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: '#111827',
  },
  sendButton: {
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingHorizontal: 18,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: { backgroundColor: '#93C5FD' },
  sendButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});