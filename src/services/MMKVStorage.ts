import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV();

export const USER_SESSION_KEY = 'user_session';

export const saveUserSession = (session: any): void => {
  try {
    storage.set(USER_SESSION_KEY, JSON.stringify(session));
    console.log('[MMKV] Sesi disimpan ke MMKV.');
  } catch (err) {
    console.error('[MMKV] Gagal menyimpan sesi:', err);
  }
};

export const loadUserSession = (): any | null => {
  try {
    const raw = storage.getString(USER_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error('[MMKV] Gagal memuat sesi:', err);
    return null;
  }
};

export const clearUserSession = (): void => {
  try {
    const mmkv: any = storage;

    if (typeof mmkv.delete === 'function') {
      mmkv.delete(USER_SESSION_KEY);
    } else if (typeof mmkv.remove === 'function') {
      mmkv.remove(USER_SESSION_KEY);
    } else if (typeof mmkv.removeItem === 'function') {
      mmkv.removeItem(USER_SESSION_KEY);
    } else {
      console.warn(
        '[MMKV] Tidak ada API penghapusan yang ditemukan; menimpa sesi dengan null.',
      );
      mmkv.set(USER_SESSION_KEY, JSON.stringify(null));
    }

    console.log('[MMKV] Sesi dibersihkan dari MMKV.');
  } catch (err) {
    console.error('[MMKV] Gagal membersihkan sesi:', err);
  }
};
