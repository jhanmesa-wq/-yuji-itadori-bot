import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import config from '../config.js';

import {
  createBotService,
  completeBotReady
} from './bot-factory.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, '../public');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

const MAX_BODY = 12 * 1024;
const rate = new Map();

function json(res, status, value) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });

  res.end(JSON.stringify(value));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', chunk => {
      body += chunk;

      if (body.length > MAX_BODY) {
        reject(new Error('Solicitud demasiado grande.'));
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('JSON inválido.'));
      }
    });

    req.on('error', reject);
  });
}

function allowedOrigin(req) {
  const origin = req.headers.origin;

  if (!origin) return true;

  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function isLimited(ip) {
  const now = Date.now();

  const previous = (rate.get(ip) || [])
    .filter(time => now - time < 60 * 60 * 1000);

  if (previous.length >= 3) {
    rate.set(ip, previous);
    return true;
  }

  previous.push(now);
  rate.set(ip, previous);
  return false;
}

export function startWebServer(port = process.env.PORT || 3000) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(
        req.url,
        `http://${req.headers.host || 'localhost'}`
      );

      if (url.pathname.startsWith('/api/')) {
        if (!allowedOrigin(req)) {
          return json(res, 403, {
            error: 'Origen no permitido.'
          });
        }

        // Configuración visual.
        if (
          req.method === 'GET' &&
          url.pathname === '/api/config'
        ) {
          return json(res, 200, {
            title: config.web?.title || config.botName,
            subtitle: config.web?.subtitle || '',
            backgroundUrl: config.web?.backgroundUrl || '',
            titleImageUrl: config.web?.titleImageUrl || '',
            connectButtonImageUrl:
              config.web?.connectButtonImageUrl || ''
          });
        }

        // CREAR BOT.
        if (
          req.method === 'POST' &&
          url.pathname === '/api/crear-bot'
        ) {
          const ip =
            req.headers['x-forwarded-for']
              ?.split(',')[0]
              ?.trim() ||
            req.socket.remoteAddress ||
            'unknown';

          if (isLimited(ip)) {
            return json(res, 429, {
              error: 'Has alcanzado el límite de solicitudes. Inténtalo más tarde.'
            });
          }

          const body = await readBody(req);

          const result = await createBotService({
            botName: body.botName,
            phone: body.phone
          });

          // 202: servicio creado, despliegue todavía en curso.
          return json(res, 202, {
            success: true,
            message: '¡Listo! Tu bot se está creando.',
            requestId: result.requestId,
            serviceId: result.serviceId,
            status: 'creando'
          });
        }

        // AVISO INTERNO DEL BOT HIJO.
        if (
          req.method === 'POST' &&
          url.pathname === '/api/internal/bot-ready'
        ) {
          const body = await readBody(req);

          const result = await completeBotReady(
            body,
            req.headers.authorization
          );

          return json(res, 200, result);
        }

        return json(res, 404, {
          error: 'Endpoint no encontrado.'
        });
      }

      let pathname = decodeURIComponent(url.pathname);

      if (pathname === '/') {
        pathname = '/index.html';
      }

      const file = path.resolve(publicDir, '.' + pathname);

      if (!file.startsWith(publicDir + path.sep)) {
        return json(res, 403, { error: 'Prohibido.' });
      }

      fs.readFile(file, (error, data) => {
        if (error) {
          return json(res, 404, {
            error: 'Archivo no encontrado.'
          });
        }

        res.writeHead(200, {
          'Content-Type':
            mime[path.extname(file)] || 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-cache'
        });

        res.end(data);
      });

    } catch (error) {
      console.error('[WEB]', error);

      json(res, 400, {
        error: error.message || 'Error procesando la solicitud.'
      });
    }
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`[WEB] Panel iniciado en puerto ${port}`);
  });

  return server;
}
