export interface EncryptedData {
  ciphertext: string;
  iv: string;
  tag: string;
}

async function importKey(key: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    key,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptEntry(key: Uint8Array, plaintext: string): Promise<EncryptedData> {
  const cryptoKey = await importKey(key);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    encoded.buffer
  );
  
  const ciphertextArray = new Uint8Array(ciphertext);
  const tag = ciphertextArray.slice(-16);
  const actualCiphertext = ciphertextArray.slice(0, -16);
  
  return {
    ciphertext: btoa(String.fromCharCode(...actualCiphertext)),
    iv: btoa(String.fromCharCode(...iv)),
    tag: btoa(String.fromCharCode(...tag)),
  };
}

export async function decryptEntry(key: Uint8Array, data: EncryptedData): Promise<string> {
  const cryptoKey = await importKey(key);
  
  const ciphertext = new Uint8Array(atob(data.ciphertext).split('').map(c => c.charCodeAt(0)));
  const iv = new Uint8Array(atob(data.iv).split('').map(c => c.charCodeAt(0)));
  const tag = new Uint8Array(atob(data.tag).split('').map(c => c.charCodeAt(0)));
  
  const combined = new Uint8Array(ciphertext.length + tag.length);
  combined.set(ciphertext);
  combined.set(tag, ciphertext.length);
  
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    combined
  );
  
  return new TextDecoder().decode(decrypted);
}