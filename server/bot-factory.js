import {
  randomBytes,
  randomUUID,
  createHash,
  timingSafeEqual
} from 'node:crypto';

import { getMongoDb } from './mongo-auth.js';
import { sendMainWhatsAppMessage } from './sessions.js';

const ENV = process.env;

function hashToken(token) {
  return createHash('sha256').update(token).digest();
}

function safeCompare(a, b) {
  const left = hashToken(a);
  const right = Buffer.from(b || '', 'hex');

  return right.length === left.length &&
    timingSafeEqual(left, right);
}

function makeServiceName(name, id) {
  const slug = String(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 35);

  return `${slug || 'yuji-bot'}-${id.slice(0, 6)}`;
}

function validateConfig() {
  const required = [
    'RENDER_API_KEY',
    'DB_URL',
    'OWNER_ID',
    'RENDER_REPO_URL',
    'MAIN_CALLBACK_URL'
  ];

  const missing = required.filter(key => !ENV[key]);

  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}`);
  }
}

async function sendFailure(phone) {
  try {
    await sendMainWhatsAppMessage(
      phone,
      'Hubo un error creando tu bot, inténtalo de nuevo en la web'
    );
  } catch (error) {
    console.error('[BOT FACTORY] No se pudo enviar el aviso:', error.message);
  }
}

export async function createBotService({ botName, phone }) {
  validateConfig();

  const name = String(botName || '').trim();
  const number = String(phone || '').replace(/\D/g, '');

  if (name.length < 2 || name.length > 32) {
    throw new Error('El nombre debe tener entre 2 y 32 caracteres.');
  }

  if (!/^\d{8,15}$/.test(number)) {
    throw new Error('El número de WhatsApp no es válido.');
  }

  const db = getMongoDb();
  const requests = db.collection('bot_requests');

  const requestId = randomUUID();
  const callbackToken = randomBytes(32).toString('hex');
  const callbackTokenHash = hashToken(callbackToken).toString('hex');

  const serviceName = makeServiceName(name, requestId);

  const record = {
    _id: requestId,
    requestId,
    botName: name,
    phone: number,
    serviceName,
    renderServiceId: null,
    status: 'creando',
    callbackTokenHash,
    notificationSent: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Primero guardamos la solicitud en MongoDB.
  await requests.insertOne(record);

  try {
    const renderBody = {
      type: 'web_service',
      name: serviceName,
      ownerId: ENV.OWNER_ID,
      repo: ENV.RENDER_REPO_URL,
      branch: ENV.RENDER_BRANCH || 'main',
      autoDeployTrigger: 'commit',

      serviceDetails: {
        runtime: 'node',
        plan: ENV.RENDER_PLAN || 'starter',
        region: ENV.RENDER_REGION || 'oregon',
        buildCommand: 'npm install',
        startCommand: 'npm start'
      },

      envVars: [
        { key: 'NODE_ENV', value: 'production' },
        { key: 'BOT_INSTANCE', value: 'true' },
        { key: 'BOT_NAME', value: name },
        { key: 'BOT_PHONE', value: number },
        { key: 'BOT_REQUEST_ID', value: requestId },
        { key: 'DB_URL', value: ENV.DB_URL },
        { key: 'MAIN_CALLBACK_URL', value: ENV.MAIN_CALLBACK_URL },
        { key: 'BOT_CALLBACK_TOKEN', value: callbackToken }
      ]
    };

    const response = await fetch(
      'https://api.render.com/v1/services',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ENV.RENDER_API_KEY}`,
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(renderBody),
        signal: AbortSignal.timeout(30000)
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data?.message ||
        data?.error ||
        `Render respondió HTTP ${response.status}`
      );
    }

    const service = data.service || data;

    if (!service.id) {
      throw new Error('Render no devolvió el ID del servicio.');
    }

    // Guardamos el ID del servicio y mantenemos estado creando.
    await requests.updateOne(
      { _id: requestId },
      {
        $set: {
          renderServiceId: service.id,
          renderDashboardUrl: service.dashboardUrl || null,
          status: 'creando',
          updatedAt: new Date()
        }
      }
    );

    // Respondemos sin esperar al despliegue.
    return {
      requestId,
      serviceId: service.id,
      status: 'creando'
    };

  } catch (error) {
    await requests.updateOne(
      { _id: requestId },
      {
        $set: {
          status: 'error',
          error: error.message,
          updatedAt: new Date()
        }
      }
    );

    await sendFailure(number);

    throw new Error(
      'No se pudo crear el servicio en Render. Se ha registrado el error.'
    );
  }
}

export async function completeBotReady(payload, authorization) {
  const db = getMongoDb();
  const requests = db.collection('bot_requests');

  const requestId = String(payload.requestId || '');
  const code = String(payload.code || '').trim();

  if (!requestId || !code) {
    throw new Error('Faltan datos del aviso.');
  }

  const record = await requests.findOne({ _id: requestId });

  if (!record) {
    throw new Error('Solicitud no encontrada.');
  }

  const token = String(authorization || '').replace(/^Bearer\s+/i, '');

  if (!token || !safeCompare(token, record.callbackTokenHash)) {
    throw new Error('Autorización inválida.');
  }

  // Evita reenviar la notificación si el hijo repite el aviso.
  if (record.notificationSent) {
    return { success: true, alreadySent: true };
  }

  const formattedCode = code.includes('-')
    ? code
    : code.length === 8
      ? `${code.slice(0, 4)}-${code.slice(4)}`
      : code;

  const message =
`¡Tu bot *${record.botName}* ya está listo! 🤖
Tu código es: ${formattedCode}
Ve a WhatsApp > Dispositivos vinculados > Vincular con número y pon este código.
El código vence en 30 segundos, si vence pídele otro con .code`;

  await sendMainWhatsAppMessage(record.phone, message);

  await requests.updateOne(
    { _id: requestId },
    {
      $set: {
        status: 'codigo_enviado',
        notificationSent: true,
        notifiedAt: new Date(),
        updatedAt: new Date()
      }
    }
  );

  return { success: true };
                      }
