import config from './config.js';

import { loadAll, watch } from './lib/loader.js';
import { preloadThumb } from './lib/helpers.js';
import ui from './lib/ui.js';

import { connectMongo } from './server/mongo-auth.js';

import {
  restoreSessions,
  startOwnerSession,
  createPairing
} from './server/sessions.js';

import { startWebServer } from './server/web.js';

process.on('unhandledRejection', error => {
  console.error('[UNHANDLED REJECTION]', error);
});

process.on('uncaughtException', error => {
  console.error('[UNCAUGHT EXCEPTION]', error);
});

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function notifyMainBot(payload) {
  const baseUrl = process.env.MAIN_CALLBACK_URL;
  const token = process.env.BOT_CALLBACK_TOKEN;

  if (!baseUrl || !token) {
    throw new Error(
      'Falta MAIN_CALLBACK_URL o BOT_CALLBACK_TOKEN.'
    );
  }

  const endpoint =
    `${baseUrl.replace(/\/+$/, '')}/api/internal/bot-ready`;

  let lastError;

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify(payload),

        signal: AbortSignal.timeout(15000)
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || `Error HTTP ${response.status}`
        );
      }

      console.log('[CHILD] Bot principal notificado.');

      return data;

    } catch (error) {
      lastError = error;

      console.error(
        `[CHILD] Aviso ${attempt}/4 fallido:`,
        error.message
      );

      if (attempt < 4) {
        await sleep(3000);
      }
    }
  }

  throw lastError || new Error(
    'No se pudo notificar al bot principal.'
  );
}

async function startChildBot() {
  const botName = process.env.BOT_NAME;
  const phone = process.env.BOT_PHONE;
  const requestId = process.env.BOT_REQUEST_ID;

  if (!botName || !phone || !requestId) {
    throw new Error(
      'Faltan BOT_NAME, BOT_PHONE o BOT_REQUEST_ID.'
    );
  }

  console.log(`[CHILD] Iniciando bot: ${botName}`);

  const session = await createPairing(phone, {
    id: requestId
  });

  if (session.status === 'connected') {
    console.log(
      '[CHILD] La sesión ya estaba conectada.'
    );

    return;
  }

  if (!session.pairingCode) {
    throw new Error(
      'No se obtuvo un código de vinculación.'
    );
  }

  await notifyMainBot({
    requestId,
    botName,
    phone,
    code: session.pairingCode
  });

  console.log(
    `[CHILD] Código de ${botName} enviado al servidor principal.`
  );
}

async function main() {
  ui.banner(config.botName);

  // MongoDB debe estar conectado antes de iniciar Baileys.
  await connectMongo();

  console.log('[YUJI] MongoDB conectado.');

  await loadAll();
  watch();

  if (process.env.BOT_INSTANCE === 'true') {
    console.log('[YUJI] MODO BOT HIJO');

    await startChildBot();

    return;
  }

  console.log('[YUJI] MODO SERVIDOR PRINCIPAL');

  if (await preloadThumb()) {
    ui.info('thumbnail menu siap');
  }

  startWebServer(process.env.PORT || 3000);
  await restoreSessions();

// Conectar automáticamente el WhatsApp Owner.
await startOwnerSession().catch(error => {
  console.error(
    '[OWNER] No se pudo iniciar la sesión Owner:',
    error.message
  );
});

console.log(
  '[YUJI] Servidor principal iniciado correctamente.'
);
}

main().catch(error => {
  console.error('[YUJI FATAL]', error);

  process.exitCode = 1;
});
