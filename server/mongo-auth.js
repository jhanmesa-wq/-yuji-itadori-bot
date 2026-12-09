import { MongoClient } from 'mongodb';
import * as baileysModule from '@rexxhayanasi/elaina-baileys';

const baileys = baileysModule.default &&
  typeof baileysModule.default === 'object'
    ? { ...baileysModule, ...baileysModule.default }
    : baileysModule;

const initAuthCreds = baileys.initAuthCreds;

let client;
let db;
let connecting;

const COLLECTIONS = {
  credentials: 'baileys_credentials',
  keys: 'baileys_signal_keys',
  sessions: 'whatsapp_sessions'
};

// Serializa Buffer y Uint8Array para guardarlos en MongoDB.
function encode(value) {
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
    return {
      __yuji_binary__: Buffer.from(value).toString('base64')
    };
  }

  if (Array.isArray(value)) {
    return value.map(encode);
  }

  if (value && typeof value === 'object') {
    const result = {};

    for (const [key, item] of Object.entries(value)) {
      result[key] = encode(item);
    }

    return result;
  }

  return value;
}

// Reconstruye los buffers al recuperar las credenciales.
function decode(value) {
  if (Array.isArray(value)) {
    return value.map(decode);
  }

  if (value && typeof value === 'object') {
    if (
      typeof value.__yuji_binary__ === 'string' &&
      Object.keys(value).length === 1
    ) {
      return Buffer.from(value.__yuji_binary__, 'base64');
    }

    const result = {};

    for (const [key, item] of Object.entries(value)) {
      result[key] = decode(item);
    }

    return result;
  }

  return value;
}

function safeSessionId(id) {
  return /^[a-f0-9-]{36}$/i.test(String(id || ''));
}

export async function connectMongo() {
  if (db) return db;
  if (connecting) return connecting;

  connecting = (async () => {
    const uri = process.env.DB_URL || process.env.MONGODB_URI;

    if (!uri) {
      throw new Error('Falta configurar DB_URL en Render.');
    }

    client = new MongoClient(uri, {
      maxPoolSize: 20,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000
    });

    await client.connect();

    db = client.db(
      process.env.MONGODB_DB || 'yuji_itadori'
    );

    await Promise.all([
      db.collection(COLLECTIONS.credentials).createIndex({
        sessionId: 1
      }),

      db.collection(COLLECTIONS.keys).createIndex({
        sessionId: 1,
        type: 1
      }),

      db.collection(COLLECTIONS.sessions).createIndex({
        status: 1
      })
    ]);

    console.log('[MONGO] Conexión establecida.');

    return db;
  })();

  try {
    return await connecting;
  } catch (error) {
    connecting = null;
    client = null;
    db = null;
    throw error;
  }
}

export function getMongoDb() {
  if (!db) {
    throw new Error('MongoDB no está conectado. Ejecuta connectMongo().');
  }

  return db;
}

export async function createMongoAuthState(sessionId) {
  if (!safeSessionId(sessionId)) {
    throw new Error('ID de sesión inválido.');
  }

  const database = getMongoDb();

  const credentialsCollection =
    database.collection(COLLECTIONS.credentials);

  const keysCollection =
    database.collection(COLLECTIONS.keys);

  const document = await credentialsCollection.findOne({
    _id: sessionId
  });

  const creds = document?.creds
    ? decode(document.creds)
    : initAuthCreds();

  const keys = {
    async get(type, ids) {
      if (!ids.length) return {};

      const documents = await keysCollection.find({
        sessionId,
        type,
        keyId: { $in: ids }
      }).toArray();

      const result = {};

      for (const item of documents) {
        result[item.keyId] = decode(item.value);
      }

      return result;
    },

    async set(data) {
      const operations = [];

      for (const [type, entries] of Object.entries(data || {})) {
        for (const [keyId, value] of Object.entries(entries || {})) {
          const filter = {
            _id: `${sessionId}:${type}:${keyId}`
          };

          if (value === null || value === undefined) {
            operations.push({
              deleteOne: { filter }
            });
          } else {
            operations.push({
              updateOne: {
                filter,
                update: {
                  $set: {
                    sessionId,
                    type,
                    keyId,
                    value: encode(value),
                    updatedAt: new Date()
                  }
                },
                upsert: true
              }
            });
          }
        }
      }

      if (operations.length) {
        await keysCollection.bulkWrite(operations, {
          ordered: false
        });
      }
    }
  };

  return {
    state: {
      creds,
      keys
    },

    async saveCreds() {
      await credentialsCollection.updateOne(
        { _id: sessionId },
        {
          $set: {
            sessionId,
            creds: encode(creds),
            updatedAt: new Date()
          },
          $setOnInsert: {
            createdAt: new Date()
          }
        },
        { upsert: true }
      );
    }
  };
}
export async function saveSessionRecord(record) {
  const database = getMongoDb();

  if (!safeSessionId(record.id)) {
    throw new Error('ID de sesión inválido.');
  }

  const { id, createdAt, ...fields } = record;

  await database.collection(COLLECTIONS.sessions).updateOne(
    { _id: id },
    [
      {
        $set: {
          ...fields,
          updatedAt: '$$NOW',
          createdAt: {
            $ifNull: [
              '$createdAt',
              { $literal: createdAt || new Date() }
            ]
          }
        }
      }
    ],
    { upsert: true }
  );
            }
export async function listSessionRecords() {
  const database = getMongoDb();

  const records = await database.collection(COLLECTIONS.sessions)
    .find({
      status: { $ne: 'logged_out' }
    })
    .toArray();

  // MongoDB guarda el identificador en _id.
  // Lo convertimos a id para que sessions.js pueda restaurarlo.
  return records.map(record => ({
    ...record,
    id: String(record._id)
  }));
}
export async function deleteMongoSession(sessionId) {
  if (!safeSessionId(sessionId)) {
    throw new Error('ID de sesión inválido.');
  }

  const database = getMongoDb();

  await Promise.all([
    database.collection(COLLECTIONS.credentials)
      .deleteOne({ _id: sessionId }),

    database.collection(COLLECTIONS.keys)
      .deleteMany({ sessionId }),

    database.collection(COLLECTIONS.sessions)
      .deleteOne({ _id: sessionId })
  ]);
}

export async function closeMongo() {
  if (client) {
    await client.close();
  }

  client = null;
  db = null;
  connecting = null;
    }
