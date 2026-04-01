const DB_NAME = "secure-zam-nurse-pdfs";
const DB_VERSION = 1;
const STORE_NAME = "encrypted_materials";

/**
 * Opens the IndexedDB database.
 */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e: any) => {
      const db = e.target.result as IDBDatabase;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Generates a non-extractable AES-GCM encryption key.
 */
async function generateEncryptionKey(): Promise<CryptoKey> {
  return await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    false, // false = non-extractable (cannot be exported from memory)
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts a Blob and stores it securely in IndexedDB.
 */
export async function storeSecurePdf(id: string, blob: Blob, metadata: any): Promise<void> {
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const key = await generateEncryptionKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encryptedBuffer = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      arrayBuffer
    );

    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      
      // We store the encrypted data, the IV, and the non-extractable CryptoKey.
      // The key is safely managed by the browser's structured clone algorithm.
      store.put({ encryptedData: encryptedBuffer, iv, key, metadata }, id);
      
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (error) {
    console.error("Failed to encrypt and store PDF:", error);
    throw error;
  }
}

/**
 * Retrieves and decrypts the PDF into memory (Uint8Array) for the canvas viewer.
 */
export async function getSecurePdf(id: string): Promise<{ data: Uint8Array; metadata: any } | null> {
  try {
    const db = await openDB();
    const record = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const request = tx.objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (!record) return null;

    const { encryptedData, iv, key, metadata } = record;

    // Decrypt directly into memory
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      encryptedData
    );

    // Return as Uint8Array for pdf.js consumption
    return { 
      data: new Uint8Array(decryptedBuffer), 
      metadata 
    };
  } catch (error) {
    console.error("Failed to retrieve and decrypt PDF:", error);
    return null;
  }
}

/**
 * Checks if a secure PDF exists in IndexedDB without fetching/decrypting it.
 */
export async function securePdfExists(id: string): Promise<boolean> {
  try {
    const db = await openDB();
    return new Promise<boolean>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).count(id);
      request.onsuccess = () => resolve(request.result > 0);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Failed to check for secure PDF:', error);
    return false;
  }
}

/**
 * Retrieves metadata for all stored secure PDFs.
 */
export async function getAllSecurePdfMetadata(): Promise<any[]> {
  try {
    const db = await openDB();
    const records = await new Promise<any[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const request = tx.objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return records.map(record => record.metadata).filter(Boolean);
  } catch (error) {
    console.error('Failed to retrieve all secure PDF metadata:', error);
    return [];
  }
}

/**
 * Removes a secure PDF from IndexedDB.
 */
export async function removeSecurePdf(id: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const request = tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (error) {
    console.error('Failed to remove secure PDF:', error);
    throw error;
  }
}