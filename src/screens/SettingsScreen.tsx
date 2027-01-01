import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PROVIDER_META } from '../constants/models';
import { deleteApiKey, hasApiKey, saveApiKey } from '../services/keyStorage';
import { AIProvider } from '../types/chat';

interface SettingsScreenProps {
  onBack: () => void;
}

export default function SettingsScreen({ onBack }: SettingsScreenProps) {
  const [configured, setConfigured] = useState<Record<AIProvider, boolean>>({
    google: false,
    groq: false,
    openrouter: false,
  });
  const [drafts, setDrafts] = useState<Record<AIProvider, string>>({
    google: '',
    groq: '',
    openrouter: '',
  });
  const [busyProvider, setBusyProvider] = useState<AIProvider | null>(null);

  const refreshStatus = useCallback(async () => {
    const [google, groq, openrouter] = await Promise.all([
      hasApiKey('google'),
      hasApiKey('groq'),
      hasApiKey('openrouter'),
    ]);
    setConfigured({ google, groq, openrouter });
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const handleSave = async (provider: AIProvider) => {
    const raw = drafts[provider].trim();
    if (!raw) {
      Alert.alert('Perhatian', 'Masukkan API Key terlebih dahulu.');
      return;
    }
    setBusyProvider(provider);
    try {
      await saveApiKey(provider, raw);
      setDrafts((prev) => ({ ...prev, [provider]: '' }));
      await refreshStatus();
      Alert.alert('Tersimpan', `API Key ${provider.toUpperCase()} disimpan aman.`);
    } catch (e) {
      Alert.alert('Gagal', e instanceof Error ? e.message : 'Gagal menyimpan key.');
    } finally {
      setBusyProvider(null);
    }
  };

  const handleDelete = (provider: AIProvider) => {
    Alert.alert(
      'Hapus API Key?',
      `Kunci ${provider.toUpperCase()} akan dihapus dari penyimpanan aman perangkat.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            setBusyProvider(provider);
            try {
              await deleteApiKey(provider);
              await refreshStatus();
            } finally {
              setBusyProvider(null);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pengaturan API Keys</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.notice}>
          Semua kunci disimpan terenkripsi secara lokal menggunakan SecureStore
          (Keychain/Keystore OS) dan tidak pernah ditampilkan ulang setelah disimpan.
        </Text>

        {PROVIDER_META.map((item) => {
          const isSaved = configured[item.provider];
          const isBusy = busyProvider === item.provider;

          return (
            <View key={item.provider} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.providerName}>{item.name}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    isSaved ? styles.statusSaved : styles.statusEmpty,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      isSaved ? styles.statusTextSaved : styles.statusTextEmpty,
                    ]}
                  >
                    {isSaved ? 'Tersimpan' : 'Belum diatur'}
                  </Text>
                </View>
              </View>

              <Text style={styles.hint}>{item.hint}</Text>

              <TextInput
                style={styles.input}
                placeholder={
                  isSaved
                    ? 'Masukkan key baru untuk mengganti...'
                    : item.placeholder
                }
                placeholderTextColor="#9CA3AF"
                value={drafts[item.provider]}
                onChangeText={(text) =>
                  setDrafts((prev) => ({ ...prev, [item.provider]: text }))
                }
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isBusy}
              />

              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.saveBtn, isBusy && styles.disabled]}
                  onPress={() => void handleSave(item.provider)}
                  disabled={isBusy}
                >
                  <Text style={styles.saveBtnText}>
                    {isBusy ? 'Memproses...' : 'Simpan Key'}
                  </Text>
                </TouchableOpacity>

                {isSaved && (
                  <TouchableOpacity
                    style={[styles.deleteBtn, isBusy && styles.disabled]}
                    onPress={() => handleDelete(item.provider)}
                    disabled={isBusy}
                  >
                    <Text style={styles.deleteBtnText}>Hapus</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  backBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  backBtnText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  content: { padding: 16, gap: 14 },
  notice: {
    fontSize: 13,
    lineHeight: 19,
    color: '#4B5563',
    backgroundColor: '#EFF6FF',
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
    padding: 12,
    borderRadius: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  providerName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  statusSaved: { backgroundColor: '#DCFCE7' },
  statusEmpty: { backgroundColor: '#F3F4F6' },
  statusText: { fontSize: 11, fontWeight: '600' },
  statusTextSaved: { color: '#166534' },
  statusTextEmpty: { color: '#6B7280' },
  hint: { fontSize: 12, color: '#6B7280' },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteBtnText: { color: '#DC2626', fontWeight: '600', fontSize: 14 },
  disabled: { opacity: 0.5 },
});