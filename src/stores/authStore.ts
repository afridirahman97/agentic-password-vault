import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { deriveKey } from '@/crypto/deriveKey';
import { encryptEntry, decryptEntry } from '@/crypto/encrypt';
import { zeroizeKey } from '@/crypto/zeroize';
import { getMeta, setMeta, getEntries, insertEntry, updateEntry, deleteEntry, getSetting, setSetting } from '@/tauri/ipc';

interface VaultEntry {
  id: number;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  tags: string[];
}

interface AuthSettings {
  lockTimeout: number;
  lockOnBlur: boolean;
}

interface AuthState {
  isLocked: boolean;
  masterKey: Uint8Array | null;
  vaultKey: Uint8Array | null;
  entries: VaultEntry[];
  settings: AuthSettings;
  searchQuery: string;
  
  register: (password: string) => Promise<void>;
  unlock: (password: string) => Promise<void>;
  lock: () => void;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  
  addEntry: (entry: Omit<VaultEntry, 'id'>) => Promise<void>;
  updateEntry: (id: number, entry: Partial<VaultEntry>) => Promise<void>;
  deleteEntry: (id: number) => Promise<void>;
  setSearchQuery: (query: string) => void;
  filteredEntries: () => VaultEntry[];
  
  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof AuthSettings>(key: K, value: AuthSettings[K]) => Promise<void>;
}

export type { AuthState, VaultEntry, AuthSettings };

const DEFAULT_SETTINGS: AuthSettings = {
  lockTimeout: 5,
  lockOnBlur: true,
};

const STORAGE_KEY = 'vault-auth-settings';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLocked: true,
      masterKey: null,
      vaultKey: null,
      entries: [],
      settings: DEFAULT_SETTINGS,
      searchQuery: '',
      
      register: async (password: string) => {
        const salt = await window.crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          true,
          ['encrypt', 'decrypt']
        ).then(() => Array.from(crypto.getRandomValues(new Uint8Array(32))))
          .then(bytes => btoa(String.fromCharCode(...bytes)));
        
        const masterKey = await deriveKey(password, salt);
        const vaultKey = crypto.getRandomValues(new Uint8Array(32));
        
        const { ciphertext, iv, tag } = await encryptEntry(masterKey, btoa(String.fromCharCode(...vaultKey)));
        
        await setMeta('salt', salt);
        await setMeta('argon2_hash', await hashPassword(password, salt));
        await setMeta('wrapped_vault_key', JSON.stringify({ ciphertext, iv, tag }));
        
        set({ masterKey, vaultKey, isLocked: false, entries: [] });
      },
      
      unlock: async (password: string) => {
        const salt = await getMeta('salt');
        const expectedHash = await getMeta('argon2_hash');
        const wrappedKeyStr = await getMeta('wrapped_vault_key');
        
        if (!salt || !expectedHash || !wrappedKeyStr) {
          throw new Error('Vault not initialized');
        }
        
        const isValid = await verifyHash(password, salt, expectedHash);
        if (!isValid) {
          throw new Error('Invalid master password');
        }
        
        const masterKey = await deriveKey(password, salt);
        const wrappedKey = JSON.parse(wrappedKeyStr) as { ciphertext: string; iv: string; tag: string };
        const vaultKeyB64 = await decryptEntry(masterKey, wrappedKey);
        const vaultKey = Uint8Array.from(atob(vaultKeyB64), c => c.charCodeAt(0));
        
        const dbEntries = await getEntries();
        const entries: VaultEntry[] = await Promise.all(
          dbEntries.map(async (e) => {
            const decrypted = await decryptEntry(vaultKey, { ciphertext: e.ciphertext, iv: e.iv, tag: e.tag });
            return JSON.parse(decrypted) as VaultEntry;
          })
        );
        
        set({ masterKey, vaultKey, isLocked: false, entries });
      },
      
      lock: () => {
        const { masterKey, vaultKey } = get();
        if (masterKey) zeroizeKey(masterKey);
        if (vaultKey) zeroizeKey(vaultKey);
        set({ isLocked: true, masterKey: null, vaultKey: null, entries: [] });
      },
      
      changePassword: async (oldPassword: string, newPassword: string) => {
        const { masterKey, vaultKey, isLocked } = get();
        if (isLocked || !masterKey || !vaultKey) throw new Error('Vault locked');
        
        const salt = await getMeta('salt');
        if (!salt) throw new Error('No salt found');
        
        const isValid = await verifyHash(oldPassword, salt, await getMeta('argon2_hash') || '');
        if (!isValid) throw new Error('Invalid current password');
        
        const newMasterKey = await deriveKey(newPassword, salt);
        const newHash = await hashPassword(newPassword, salt);
        const { ciphertext, iv, tag } = await encryptEntry(newMasterKey, btoa(String.fromCharCode(...vaultKey!)));
        
        await setMeta('argon2_hash', newHash);
        await setMeta('wrapped_vault_key', JSON.stringify({ ciphertext, iv, tag }));
        
        zeroizeKey(masterKey);
        set({ masterKey: newMasterKey });
      },
      
      addEntry: async (entry) => {
        const { vaultKey } = get();
        if (!vaultKey) throw new Error('Vault locked');
        
        const encrypted = await encryptEntry(vaultKey, JSON.stringify(entry));
        const id = await insertEntry(encrypted.ciphertext, encrypted.iv, encrypted.tag);
        
        set({ entries: [{ ...entry, id }, ...get().entries] });
      },
      
      updateEntry: async (id, updates) => {
        const { vaultKey, entries } = get();
        if (!vaultKey) throw new Error('Vault locked');
        
        const existing = entries.find(e => e.id === id);
        if (!existing) throw new Error('Entry not found');
        
        const updated = { ...existing, ...updates };
        const encrypted = await encryptEntry(vaultKey, JSON.stringify(updated));
        await updateEntry(id, encrypted.ciphertext, encrypted.iv, encrypted.tag);
        
        set({ entries: entries.map(e => e.id === id ? updated : e) });
      },
      
      deleteEntry: async (id) => {
        await deleteEntry(id);
        set({ entries: get().entries.filter(e => e.id !== id) });
      },
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      filteredEntries: () => {
        const { entries, searchQuery } = get();
        if (!searchQuery.trim()) return entries;
        
        const query = searchQuery.toLowerCase();
        return entries.filter(e =>
          e.title.toLowerCase().includes(query) ||
          e.username.toLowerCase().includes(query) ||
          e.url.toLowerCase().includes(query) ||
          e.tags.some(t => t.toLowerCase().includes(query))
        );
      },
      
      loadSettings: async () => {
        const lockTimeout = await getSetting('lockTimeout');
        const lockOnBlur = await getSetting('lockOnBlur');
        
        set({
          settings: {
            lockTimeout: lockTimeout ? parseInt(lockTimeout, 10) : DEFAULT_SETTINGS.lockTimeout,
            lockOnBlur: lockOnBlur ? lockOnBlur === 'true' : DEFAULT_SETTINGS.lockOnBlur,
          }
        });
      },
      
      updateSetting: async (key, value) => {
        await setSetting(key, String(value));
        set({ settings: { ...get().settings, [key]: value } });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ settings: state.settings }),
    }
  )
);

async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await deriveKey(password, salt);
  return btoa(String.fromCharCode(...key));
}

async function verifyHash(password: string, salt: string, expectedHash: string): Promise<boolean> {
  const derived = await deriveKey(password, salt);
  const expected = Uint8Array.from(atob(expectedHash), c => c.charCodeAt(0));
  return derived.length === expected.length && derived.every((val, i) => val === expected[i]);
}