import { deriveKey as tauriDeriveKey } from '@/tauri/ipc';

export async function deriveKey(password: string, salt: string): Promise<Uint8Array> {
  return tauriDeriveKey(password, salt);
}