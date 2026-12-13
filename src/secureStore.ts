
const DB = 'nsn-farms-secure-v1';
const STORE = 'vault';
const KEY = 'main';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function derive(
  pass: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pass),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const saltBuffer = Uint8Array.from(salt).buffer as ArrayBuffer;

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 310000,
      hash: 'SHA-256'
    },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function hasVault(): Promise<boolean> {
  const db = await openDB();
  return new Promise((resolve) => {
    const request = db.transaction(STORE)
      .objectStore(STORE).get(KEY);
    request.onsuccess = () => resolve(!!request.result);
    request.onerror = () => resolve(false);
  });
}

export async function saveVault(
  pass: string,
  data: unknown
): Promise<void> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(pass, salt);
  const plain = new TextEncoder().encode(JSON.stringify(data));
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plain
  );

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(
      { salt: [...salt], iv: [...iv], cipher },
      KEY
    );
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadVault(pass: string): Promise<unknown> {
  const db = await openDB();

  const record: any = await new Promise((resolve, reject) => {
    const request = db.transaction(STORE)
      .objectStore(STORE).get(KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  if (!record) throw new Error('No local vault found');

  try {
    const key = await derive(pass, new Uint8Array(record.salt));
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(record.iv) },
      key,
      record.cipher
    );
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error('Incorrect passphrase or damaged data');
  }
}

export async function exportBackup(
  pass: string,
  data: unknown
): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(pass, salt);

  const plain = new TextEncoder().encode(JSON.stringify({
    format: 'NSN-FARMS-BACKUP',
    version: 1,
    createdAt: new Date().toISOString(),
    data
  }));

  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plain
  );

  return JSON.stringify({
    format: 'NSN-FARMS-ENCRYPTED',
    salt: [...salt],
    iv: [...iv],
    cipher: Array.from(new Uint8Array(cipher))
  });
}

export async function importBackup(
  pass: string,
  file: string
): Promise<unknown> {
  const record = JSON.parse(file);

  if (record.format !== 'NSN-FARMS-ENCRYPTED') {
    throw new Error('Unsupported backup file');
  }

  const key = await derive(pass, new Uint8Array(record.salt));

  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(record.iv) },
    key,
    new Uint8Array(record.cipher)
  );

  const parsed = JSON.parse(new TextDecoder().decode(plain));

  if (parsed.format !== 'NSN-FARMS-BACKUP') {
    throw new Error('Invalid backup');
  }

  return parsed.data;
}
