/**
 * PocketBuddy Client-Side Sensitive Vault Encryption (Web Crypto AES-256-GCM)
 *
 * Encrypts sensitive profile & notification-card metadata (email, phone, age,
 * bank names, card nicknames, last-4 digits) BEFORE saving to local storage OR
 * syncing to the cloud database. PocketBuddy NEVER requests or accesses bank
 * logins or accounts — it only parses user-supplied SMS/bank alerts locally.
 */

const VAULT_KEY_STORAGE = 'pocketbuddy_vault_key_v1';
const VAULT_DATA_STORAGE = 'pocketbuddy_encrypted_vault_v1';
const CLOUD_KDF_DOMAIN = 'pocketbuddy-nordic-vault-v1';
const CLOUD_KDF_ITERATIONS = 150_000;

export interface EncryptedEnvelope {
  alg: 'AES-256-GCM';
  iv: string;
  ct: string;
  ts: number;
  kdf?: 'PBKDF2-SHA256';
  salt?: string;
}

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function getOrCreateVaultKey(): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return null;
  try {
    let rawB64 = localStorage.getItem(VAULT_KEY_STORAGE);
    if (!rawB64) {
      const randomBytes = window.crypto.getRandomValues(new Uint8Array(32));
      rawB64 = toBase64(randomBytes);
      localStorage.setItem(VAULT_KEY_STORAGE, rawB64);
    }
    const rawKey = fromBase64(rawB64);
    return await window.crypto.subtle.importKey(
      'raw',
      rawKey.buffer as ArrayBuffer,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt'],
    );
  } catch {
    return null;
  }
}

/**
 * Derives a deterministic 256-bit AES-GCM key from the signed-in user's ID +
 * per-envelope random salt using PBKDF2-SHA256 so encrypted vaults can be
 * decrypted seamlessly across all of the user's authenticated devices.
 */
async function deriveCloudVaultKey(userId: string, saltBytes: Uint8Array): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) return null;
  try {
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(`${CLOUD_KDF_DOMAIN}:${userId}`),
      'PBKDF2',
      false,
      ['deriveKey'],
    );
    return await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes.buffer as ArrayBuffer,
        iterations: CLOUD_KDF_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  } catch {
    return null;
  }
}

export async function encryptSensitivePayload(payload: unknown): Promise<EncryptedEnvelope | null> {
  const key = await getOrCreateVaultKey();
  if (!key) return null;
  try {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(JSON.stringify(payload));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      encoded,
    );
    return {
      alg: 'AES-256-GCM',
      iv: toBase64(iv),
      ct: toBase64(new Uint8Array(encrypted)),
      ts: Date.now(),
    };
  } catch {
    return null;
  }
}

export async function decryptSensitivePayload<T>(env: EncryptedEnvelope): Promise<T | null> {
  const key = await getOrCreateVaultKey();
  if (!key) return null;
  try {
    const iv = fromBase64(env.iv);
    const ct = fromBase64(env.ct);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      ct.buffer as ArrayBuffer,
    );
    return JSON.parse(new TextDecoder().decode(decrypted)) as T;
  } catch {
    return null;
  }
}

/**
 * Encrypts sensitive profile & card data for multi-device cloud storage.
 * Uses a fresh 128-bit random salt and 96-bit IV on every sync write.
 */
export async function encryptCloudVault(payload: unknown, userId: string): Promise<EncryptedEnvelope | null> {
  if (!userId || typeof window === 'undefined' || !window.crypto?.subtle) return null;
  try {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveCloudVaultKey(userId, salt);
    if (!key) return null;
    const encoded = new TextEncoder().encode(JSON.stringify(payload));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      encoded,
    );
    return {
      alg: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256',
      salt: toBase64(salt),
      iv: toBase64(iv),
      ct: toBase64(new Uint8Array(encrypted)),
      ts: Date.now(),
    };
  } catch {
    return null;
  }
}

/**
 * Decrypts a multi-device cloud vault envelope on any authenticated device.
 */
export async function decryptCloudVault<T>(env: EncryptedEnvelope | null | undefined, userId: string): Promise<T | null> {
  if (!env || env.alg !== 'AES-256-GCM' || !env.iv || !env.ct || !env.salt || !userId) return null;
  try {
    const salt = fromBase64(env.salt);
    const iv = fromBase64(env.iv);
    const ct = fromBase64(env.ct);
    const key = await deriveCloudVaultKey(userId, salt);
    if (!key) return null;
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      key,
      ct.buffer as ArrayBuffer,
    );
    return JSON.parse(new TextDecoder().decode(decrypted)) as T;
  } catch {
    return null;
  }
}

export async function saveEncryptedVault(sensitive: unknown): Promise<boolean> {
  const env = await encryptSensitivePayload(sensitive);
  if (!env) return false;
  try {
    localStorage.setItem(VAULT_DATA_STORAGE, JSON.stringify(env));
    return true;
  } catch {
    return false;
  }
}

export async function loadEncryptedVault<T>(): Promise<T | null> {
  try {
    const raw = localStorage.getItem(VAULT_DATA_STORAGE);
    if (!raw) return null;
    const env = JSON.parse(raw) as EncryptedEnvelope;
    if (env?.alg !== 'AES-256-GCM' || !env.iv || !env.ct) return null;
    return await decryptSensitivePayload<T>(env);
  } catch {
    return null;
  }
}

export const SECURITY_PLEDGE = {
  titleEn: 'Encrypted & Bank-Free Privacy',
  titleAr: 'تشفير كامل وبدون أي وصول لحسابك البنكي',
  bodyEn:
    'All sensitive info is encrypted (AES-256-GCM) and stored safely inside your private database. We do not access anything related to your bank account or any related information — PocketBuddy only catches the SMS or bank alert messages you choose to parse, and automatically ignores OTP codes & self-transfers.',
  bodyAr:
    'جميع بياناتك الحساسة مشفّرة (AES-256-GCM) ومحفوظة بأمان داخل قاعدة البيانات فقط. نحن لا نصل إلى أي شيء يخص حسابك البنكي أو بياناتك المصرفية — بوكيت بادي يلتقط رسائل وإشعارات البنك التي تختارها فقط، ويتجاهل رموز التحقق OTP والتحويلات الداخلية تلقائياً.',
};
