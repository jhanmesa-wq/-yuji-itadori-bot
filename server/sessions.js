import { randomUUID } from 'node:crypto';
import pino from 'pino';

import config from '../config.js';

import {
  makeWASocket,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  Browsers
} from '../lib/baileys.js';

import {
  createMongoAuthState,
  saveSessionRecord,
  listSessionRecords,
  deleteMongoSession
} from './mongo-auth.js';

import { handleUpsert } from '../lib/handler.js';
import { onParticipants } from '../lib/events.js';

const logger = pino({ level: 'silent' });

const sessions = new Map();

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

const safeId = id =>
  /^[a-f0-9-]{36}$/i.test(String(id || ''));
// ID permanente de la sesión Owner.
const OWNER_SESSION_ID =
  process.env.OWNER_SESSION_ID ||
  '00000000-0000-4000-8000-000000000001';

function publicState(session) {
  return {
    id: session.id,
    phone: session.phone,
    status: session.status,
    pairingCode:
      session.status === 'waiting_pairing'
        ? session.pairingCode
        : null,
    connectedNumber: session.connectedNumber || null,
    error: session.error || null,
    createdAt: session.createdAt
  };
}

async function updateSession(session, extra = {}) {
  await saveSessionRecord({
    id: session.id,
    phone: session.phone || '',
    status: session.status,
    connectedNumber: session.connectedNumber || null,
    createdAt: session.createdAt,
    ...extra
  });
}

async function connectSocket(session, { newPair = false } = {}) {
  if (session.connecting || session.removing) return;

  session.connecting = true;
  session.status = newPair ? 'starting' : 'reconnecting';
  session.error = null;

  await updateSession(session).catch(error => {
    console.error('[SESSION] Error guardando estado:', error.message);
  });

  try {
    const {
      state,
      saveCreds
    } = await createMongoAuthState(session.id);

    const latest = await fetchLatestBaileysVersion()
      .catch(() => null);

    const version = latest?.version;

    const sock = makeWASocket({
      ...(version ? { version } : {}),
      logger,

      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(
          state.keys,
          logger
        )
      },

      browser:
        Browsers?.ubuntu?.('Chrome') ??
        ['Ubuntu', 'Chrome', '20.0.04'],

      markOnlineOnConnect: true,
      syncFullHistory: false,
      generateHighQualityLinkPreview: true
    });

    session.sock = sock;
    session.connecting = false;

    sock.ev.on('creds.update', async () => {
      try {
        await saveCreds();
      } catch (error) {
        console.error(
          `[SESSION ${session.id}] Error guardando credenciales:`,
          error.message
        );
      }
    });

    sock.ev.on('messages.upsert', update => {
      Promise.resolve(handleUpsert(sock, update))
        .catch(error => console.error('[MESSAGE]', error));
    });

    sock.ev.on('group-participants.update', event => {
      Promise.resolve(onParticipants(sock, event))
        .catch(error => console.error('[GROUP]', error));
    });

    sock.ev.on('connection.update', async update => {
      const { connection, lastDisconnect } = update;

      if (connection === 'open') {
        session.status = 'connected';
        session.pairingCode = null;
        session.error = null;

        session.connectedNumber = String(
          sock.user?.id || ''
        )
          .split(':')[0]
          .split('@')[0];

        await updateSession(session);

        console.log(
          `[SESSION ${session.id}] WhatsApp conectado: ${session.connectedNumber}`
        );

        return;
      }

      if (connection === 'close') {
        const code =
          lastDisconnect?.error?.output?.statusCode;

        session.sock = null;

        if (code === DisconnectReason.loggedOut) {
          session.status = 'logged_out';
          session.error = 'La sesión fue cerrada desde WhatsApp.';

          await deleteMongoSession(session.id)
            .catch(error => console.error('[MONGO]', error));

          sessions.delete(session.id);

          return;
        }

        session.status = 'disconnected';

        await updateSession(session).catch(() => {});

        if (!session.removing) {
          console.warn(
            `[SESSION ${session.id}] Conexión cerrada (${code ?? 'desconocido'}).`
          );

          setTimeout(() => {
            connectSocket(session).catch(error => {
              console.error('[RECONNECT]', error);
            });
          }, 4000).unref?.();
        }
      }
    });

    // Generación del código para una sesión nueva.
    if (newPair && !state.creds.registered) {
      setTimeout(async () => {
        if (
          session.status === 'connected' ||
          session.removing ||
          !session.sock
        ) {
          return;
        }

        try {
          const code = await session.sock.requestPairingCode(
            session.phone
          );

          session.pairingCode = String(code)
            .replace(/(.{4})/g, '$1-')
            .replace(/-$/, '');

          session.status = 'waiting_pairing';
          session.error = null;

          await updateSession(session);

          session.resolveCode?.(session.pairingCode);

if (session.id === OWNER_SESSION_ID) {
  console.log('');
  console.log('================================================');
  console.log('[OWNER] CÓDIGO DE VINCULACIÓN DE WHATSAPP');
  console.log(`[OWNER] Número configurado: +${session.phone}`);
  console.log(`[OWNER] CÓDIGO: ${session.pairingCode}`);
  console.log('[OWNER] WhatsApp > Dispositivos vinculados >');
  console.log('[OWNER] Vincular dispositivo > Vincular con número.');
  console.log('================================================');
  console.log('');
} else {
  console.log(
    `[SESSION ${session.id}] Código de vinculación generado.`
  );
}

        } catch (error) {
          session.status = 'error';
          session.error = error.message;

          await updateSession(session).catch(() => {});

          session.rejectCode?.(error);

          console.error(
            `[SESSION ${session.id}] Error de pairing:`,
            error.message
          );
        }
      }, 5000).unref?.();

    } else if (state.creds.registered) {
      session.status = 'reconnecting';
      await updateSession(session);
    }

  } catch (error) {
    session.connecting = false;
    session.status = 'error';
    session.error = error.message;

    await updateSession(session).catch(() => {});

    session.rejectCode?.(error);

    console.error(
      `[SESSION ${session.id}]`,
      error
    );
  }
}

export async function createPairing(
  phone,
  { id: requestedId } = {}
) {
  const digits = String(phone || '').replace(/\D/g, '');

  if (digits.length < 8 || digits.length > 15) {
    throw new Error(
      'Introduce el número internacional con código de país.'
    );
  }

  const id = requestedId || randomUUID();

  if (!safeId(id)) {
    throw new Error('Identificador de sesión inválido.');
  }

  // Si la sesión ya existe en este proceso, no la duplicamos.
  const existing = sessions.get(id);

  if (existing) {
    if (existing.status === 'waiting_pairing') {
      return publicState(existing);
    }

    if (existing.status === 'connected') {
      return publicState(existing);
    }

    throw new Error(
      'Esta sesión ya está iniciada. Consulta su estado antes de crear otra.'
    );
  }

  const active = [...sessions.values()].filter(session =>
    !['logged_out', 'error'].includes(session.status)
  );

  const maxSessions = Number(config.maxSessions || 25);

  if (active.length >= maxSessions) {
    throw new Error(
      `Se alcanzó el límite de ${maxSessions} conexiones.`
    );
  }

  const session = {
    id,
    phone: digits,
    status: 'queued',
    pairingCode: null,
    connectedNumber: null,
    error: null,
    createdAt: new Date().toISOString(),
    sock: null,
    connecting: false,
    removing: false,
    resolveCode: null,
    rejectCode: null
  };

  sessions.set(id, session);

  session.codePromise = new Promise((resolve, reject) => {
    session.resolveCode = resolve;
    session.rejectCode = reject;
  });

  await updateSession(session);

  await connectSocket(session, {
    newPair: true
  });

  const result = await Promise.race([
    session.codePromise.then(code => ({ code })),

    sleep(25000).then(() => ({
      timeout: true
    }))
  ]);

  if (result.code || session.status === 'connected') {
    return publicState(session);
  }

  throw new Error(
    session.error ||
    'No se pudo generar el código de vinculación.'
  );
}
export async function startOwnerSession() {
  const phone = String(config.owner?.[0]?.number || '')
    .replace(/\D/g, '');

  if (!phone) {
    console.warn(
      '[OWNER] BOT_OWNER_PHONE no está configurado. Se omite la conexión automática.'
    );
    return null;
  }

  const existing = sessions.get(OWNER_SESSION_ID);

  // Si MongoDB ya restauró la sesión, no crear otra.
  if (existing) {
    console.log(
      `[OWNER] Sesión Owner encontrada. Estado actual: ${existing.status}`
    );

    return publicState(existing);
  }

  console.log(
    `[OWNER] No existe una sesión guardada. Iniciando vinculación para +${phone}.`
  );

  return createPairing(phone, {
    id: OWNER_SESSION_ID
  });
}
export function getSession(id) {
  if (!safeId(id)) return null;

  const session = sessions.get(id);

  return session ? publicState(session) : null;
}

export async function removeSession(id) {
  if (!safeId(id)) return false;

  const session = sessions.get(id);

  if (!session) return false;

  session.removing = true;

  try {
    session.sock?.end?.(
      new Error('Sesión eliminada desde el panel.')
    );
  } catch {}

  sessions.delete(id);

  await deleteMongoSession(id);

  return true;
}

export async function restoreSessions() {
  const records = await listSessionRecords();

  let restored = 0;

  for (const record of records) {
    if (!safeId(record.id)) continue;

    if (sessions.has(record.id)) continue;

    const session = {
      id: record.id,
      phone: record.phone || '',
      status: 'restoring',
      pairingCode: null,
      connectedNumber: record.connectedNumber || null,
      error: null,
      createdAt: record.createdAt || new Date().toISOString(),
      sock: null,
      connecting: false,
      removing: false,
      resolveCode: null,
      rejectCode: null
    };

    sessions.set(session.id, session);

    await connectSocket(session, {
  newPair: session.id === OWNER_SESSION_ID
});

    restored++;

    await sleep(250);
  }

  console.log(
    `[SESSIONS] ${restored} sesión(es) restaurada(s) desde MongoDB.`
  );

  return restored;
}

// Envía mensajes desde la sesión principal.
export async function sendMainWhatsAppMessage(phone, message) {
  const destination = String(phone || '').replace(/\D/g, '');

  if (!/^\d{8,15}$/.test(destination)) {
    throw new Error('Número de destino inválido.');
  }

  const ownerNumber = String(
    config.owner?.[0]?.number || ''
  ).replace(/\D/g, '');

  if (!ownerNumber) {
    throw new Error(
      'Configura el número principal en config.owner[0].number.'
    );
  }

  const mainSession = [...sessions.values()].find(session => {
    if (
      session.status !== 'connected' ||
      !session.sock?.user?.id
    ) {
      return false;
    }

    const connectedNumber = String(session.sock.user.id)
      .split(':')[0]
      .split('@')[0]
      .replace(/\D/g, '');

    return connectedNumber === ownerNumber;
  });

  if (!mainSession) {
    throw new Error(
      'El WhatsApp principal no está conectado.'
    );
  }
  const sock = mainSession.sock;

  let jid = `${destination}@s.whatsapp.net`;

  try {
    const [found] = await sock.onWhatsApp(destination);

    if (!found?.exists) {
      throw new Error(
        `El número +${destination} no tiene WhatsApp. Revisa el código de país.`
      );
    }

    jid = found.jid || jid;
  } catch (error) {
    if (/no tiene WhatsApp/.test(error.message)) throw error;

    console.warn(
      '[MAIN-MSG] No se pudo verificar el número, se usará el JID directo:',
      error.message
    );
  }

  const sent = await sock.sendMessage(jid, {
    text: String(message)
  });

  console.log(
    `[MAIN-MSG] Mensaje enviado a +${destination} (${jid}) id=${sent?.key?.id || 'sin-id'}` +
    (destination === ownerNumber ? ' [ATENCIÓN: el destino es el propio Owner]' : '')
  );

  return true;
    }
