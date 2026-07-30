/**
 * Thin key-value store backed by expo-file-system (SDK 57 class-based API).
 * Drop-in replacement for AsyncStorage — works in Expo Go without a native build.
 */
import { Directory, File, Paths } from 'expo-file-system';

const KV_DIR = new Directory(Paths.document, 'mubryx_kv');

function getFile(key: string): File {
  const safe = key.replace(/[^a-zA-Z0-9_\-]/g, '_');
  return new File(KV_DIR, safe + '.json');
}

export const Storage = {
  async setItem(key: string, value: string): Promise<void> {
    if (!KV_DIR.exists) KV_DIR.create();
    const file = getFile(key);
    file.write(value);
  },

  async getItem(key: string): Promise<string | null> {
    try {
      const file = getFile(key);
      if (!file.exists) return null;
      return file.text();
    } catch {
      return null;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      const file = getFile(key);
      if (file.exists) file.delete();
    } catch { /* ignore */ }
  },
};
