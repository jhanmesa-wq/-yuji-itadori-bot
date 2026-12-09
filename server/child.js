import { createPairing } from './sessions.js';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function notifyMain(payload) {
  const baseUrl = process.env.MAIN_CALLBACK_URL;
  const token = process.env.BOT_CALLBACK_TOKEN;

  if (!baseUrl || !token) {
    throw new Error('Falta MAIN_CALLBACK_URL o BOT_CALLBACK_TOKEN.');
  }

  const url =
    `${baseUrl.replace(/\/+$/, '')}/api/internal/bot-ready`;

  let lastError;

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(url, {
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
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      console.log('[CHILD] Aviso enviado al bot principal.');
      return data;

    } catch (error) {
      lastError = error;
      console.error(
        `[CHILD] Intento ${attempt} fallido:`,
        error.message
      );

      if (attempt < 4) {
        await sleep(3000);
      }
    }
  }

  throw lastError || new Error('No se pudo avisar al bot principal.');
}

export async function startChildBot() {
  const botName = process.env.BOT_NAME;
  const phone = process.env.BOT_PHONE;
  const requestId = process.env.BOT_REQUEST_ID;

  if (!botName || !phone || !requestId) {
    throw new Error('Faltan variables del bot hijo.');
  }

  console.log(`[CHILD] Iniciando ${botName}`);

  const session = await createPairing(phone, {
    id: requestId
  });

  if (session.status === 'connected') {
    console.log('[CHILD] Sesión recuperada desde MongoDB.');
    return;
  }

  if (!session.pairingCode) {
    throw new Error(
      session.error || 'No se pudo generar el código de vinculación.'
    );
  }

  await notifyMain({
    requestId,
    botName,
    phone,
    code: session.pairingCode
  });

  console.log('[CHILD] Código generado y enviado al servidor principal.');
}
