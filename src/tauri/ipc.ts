import { invoke } from '@tauri-apps/api/core';

export interface Entry {
  id: number;
  ciphertext: string;
  iv: string;
  tag: string;
  created_at: number;
  updated_at: number;
}

export async function deriveKey(password: string, salt: string): Promise<Uint8Array> {
  return invoke<Uint8Array>('derive_key', { password, salt });
}

export async function verifyHash(password: string, salt: string, expectedHash: string): Promise<boolean> {
  return invoke<boolean>('verify_hash', { password, salt, expected_hash: expectedHash });
}

export async function generateSalt(): Promise<string> {
  return invoke<string>('generate_salt');
}

export async function getMeta(key: string): Promise<string | null> {
  return invoke<string | null>('get_meta', { key });
}

export async function setMeta(key: string, value: string): Promise<void> {
  return invoke<void>('set_meta', { key, value });
}

export async function getEntries(): Promise<Entry[]> {
  return invoke<Entry[]>('get_entries');
}

export async function insertEntry(ciphertext: string, iv: string, tag: string): Promise<number> {
  return invoke<number>('insert_entry', { ciphertext, iv, tag });
}

export async function updateEntry(id: number, ciphertext: string, iv: string, tag: string): Promise<void> {
  return invoke<void>('update_entry', { id, ciphertext, iv, tag });
}

export async function deleteEntry(id: number): Promise<void> {
  return invoke<void>('delete_entry', { id });
}

export async function getSetting(key: string): Promise<string | null> {
  return invoke<string | null>('get_setting', { key });
}

export async function setSetting(key: string, value: string): Promise<void> {
  return invoke<void>('set_setting', { key, value });
}