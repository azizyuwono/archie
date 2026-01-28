/**
 * Secure Storage Module with Web Crypto API Encryption
 * 
 * Replaces raw localStorage access with encrypted storage to protect sensitive data
 * like API keys. Uses AES-GCM encryption with session-scoped keys.
 * 
 * @module lib/storage/secure
 */

const ENCRYPTION_KEY_NAME = 'vibe_architect_encryption_key';
const STORAGE_VERSION = '1.0';

/**
 * Generate or retrieve the encryption key from sessionStorage
 * Key is ephemeral - cleared when browser closes
 */
async function getEncryptionKey(): Promise<CryptoKey> {
  const stored = sessionStorage.getItem(ENCRYPTION_KEY_NAME);
  
  if (stored) {
    try {
      const rawKey = Uint8Array.from(atob(stored), c => c.charCodeAt(0));
      return await crypto.subtle.importKey(
        'raw',
        rawKey,
        'AES-GCM',
        false,
        ['encrypt', 'decrypt']
      );
    } catch {
      // Corrupted key, generate new one
      sessionStorage.removeItem(ENCRYPTION_KEY_NAME);
    }
  }

  // Generate new 256-bit key
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );

  // Store in sessionStorage (ephemeral)
  const exported = await crypto.subtle.exportKey('raw', key);
  const base64Key = btoa(String.fromCharCode(...new Uint8Array(exported)));
  sessionStorage.setItem(ENCRYPTION_KEY_NAME, base64Key);
  
  return key;
}

/**
 * Encrypt a string value using AES-GCM
 * Returns base64-encoded IV + ciphertext
 */
async function encryptValue(value: string): Promise<string> {
  const key = await getEncryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV for GCM
  const encoded = new TextEncoder().encode(value);
  
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  
  // Combine IV + ciphertext for storage
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);
  
  return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypt a base64-encoded encrypted value
 */
async function decryptValue(encrypted: string): Promise<string> {
  const key = await getEncryptionKey();
  const combined = Uint8Array.from(atob(encrypted), c => c.charCodeAt(0));
  
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );
  
  return new TextDecoder().decode(decrypted);
}

/**
 * Check if a value is encrypted (starts with base64 blob)
 */
function isEncrypted(value: string): boolean {
  // Encrypted values are base64 and at least 12 bytes (IV) + some ciphertext
  return /^[A-Za-z0-9+/]+=*$/.test(value) && value.length > 16;
}

/**
 * Calculate current localStorage usage
 */
export function getStorageUsage(): { used: number; total: number; percentage: number } {
  let used = 0;
  for (const key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      used += localStorage[key].length + key.length;
    }
  }
  
  const total = 5 * 1024 * 1024; // 5MB typical limit
  const percentage = (used / total) * 100;
  
  return { used, total, percentage };
}

/**
 * Secure storage API with encryption and quota handling
 */
export const secureStorage = {
  /**
   * Store an encrypted value
   * Throws if quota exceeded (caller should handle and trigger backup)
   */
  async setItem(key: string, value: string): Promise<void> {
    try {
      const encrypted = await encryptValue(value);
      const envelope = JSON.stringify({
        version: STORAGE_VERSION,
        data: encrypted,
        timestamp: Date.now(),
      });
      
      localStorage.setItem(key, envelope);
    } catch (e) {
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        throw new Error('QUOTA_EXCEEDED');
      }
      throw e;
    }
  },

  /**
   * Retrieve and decrypt a value
   * Auto-migrates plaintext values to encrypted format
   */
  async getItem(key: string): Promise<string | null> {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    
    try {
      // Try parsing as encrypted envelope
      const envelope = JSON.parse(raw);
      if (envelope.version && envelope.data) {
        return await decryptValue(envelope.data);
      }
      // Valid JSON but not our envelope format - treat as plaintext
    } catch (_error) {
      // If it looks like our envelope format but decryption failed, remove it
      if (raw.startsWith('{') && raw.includes('"version"') && raw.includes('"data"')) {
        console.warn('[secureStorage] Removing corrupted encrypted data');
        localStorage.removeItem(key);
        return null;
      }
      // Otherwise, might be plaintext legacy value, continue below
    }
    
    // Check if it's a plaintext value that needs migration
    if (!isEncrypted(raw)) {
      // Auto-migrate: encrypt and re-save
      try {
        await this.setItem(key, raw);
        return raw;
      } catch {
        // Migration failed, return original value
        return raw;
      }
    }
    
    // Corrupted data, remove it
    localStorage.removeItem(key);
    return null;
  },

  /**
   * Remove an item from storage
   */
  removeItem(key: string): void {
    localStorage.removeItem(key);
  },

  /**
   * Clear all items (use with caution)
   */
  clear(): void {
    localStorage.clear();
    sessionStorage.removeItem(ENCRYPTION_KEY_NAME);
  },

  /**
   * Check storage quota status
   */
  getQuotaStatus(): { used: number; total: number; percentage: number; warning: boolean } {
    const usage = getStorageUsage();
    return {
      ...usage,
      warning: usage.percentage > 80, // Warn at 80%
    };
  }
};
