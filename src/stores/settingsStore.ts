import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getSetting, setSetting } from '@/tauri/ipc';

interface GeneratorConfig {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const DEFAULT_GENERATOR: GeneratorConfig = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

export interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  lockTimeout: number;
  lockOnBlur: boolean;
  generator: GeneratorConfig;
  
  loadSettings: () => Promise<void>;
  updateTheme: (theme: 'light' | 'dark' | 'system') => Promise<void>;
  updateLockTimeout: (timeout: number) => Promise<void>;
  updateLockOnBlur: (enabled: boolean) => Promise<void>;
  updateGenerator: (config: Partial<GeneratorConfig>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      lockTimeout: 5,
      lockOnBlur: true,
      generator: DEFAULT_GENERATOR,
      
      loadSettings: async () => {
        const [theme, lockTimeout, lockOnBlur, generator] = await Promise.all([
          getSetting('theme'),
          getSetting('lockTimeout'),
          getSetting('lockOnBlur'),
          getSetting('generator'),
        ]);
        
        set({
          theme: (theme as 'light' | 'dark' | 'system') || 'system',
          lockTimeout: lockTimeout ? parseInt(lockTimeout, 10) : 5,
          lockOnBlur: lockOnBlur === 'true',
          generator: generator ? JSON.parse(generator) : DEFAULT_GENERATOR,
        });
      },
      
      updateTheme: async (theme) => {
        await setSetting('theme', theme);
        set({ theme });
      },
      
      updateLockTimeout: async (lockTimeout) => {
        await setSetting('lockTimeout', String(lockTimeout));
        set({ lockTimeout });
      },
      
      updateLockOnBlur: async (lockOnBlur) => {
        await setSetting('lockOnBlur', String(lockOnBlur));
        set({ lockOnBlur });
      },
      
      updateGenerator: async (config) => {
        const generator = { ...get().generator, ...config };
        await setSetting('generator', JSON.stringify(generator));
        set({ generator });
      },
    }),
    {
      name: 'vault-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export type { SettingsState, GeneratorConfig };