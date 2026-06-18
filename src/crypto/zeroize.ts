export function zeroizeKey(key: Uint8Array): void {
  key.fill(0);
}

export function zeroizeBuffer(buffer: ArrayBuffer): void {
  new Uint8Array(buffer).fill(0);
}