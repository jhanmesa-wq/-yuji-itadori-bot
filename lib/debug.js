// lib/debug.js - versión ESM
export function attachDebug(sock) {
  console.log('[DEBUG] Debug activado - esperando eventos de WhatsApp...');

  sock.ev.on('messages.upsert', (m) => {
    try {
      const msg = m.messages?.[0];
      if (!msg) {
        console.log('[DEBUG] messages.upsert sin mensajes', JSON.stringify(m).slice(0, 500));
        return;
      }
      const from = msg.key?.remoteJid || 'sin-jid';
      const fromMe = msg.key?.fromMe;
      const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || '[no es texto]';
      console.log(`[DEBUG] MENSAJE RECIBIDO | from: ${from} | fromMe: ${fromMe} | type: ${m.type} | text: ${text}`);
    } catch (e) {
      console.log('[DEBUG] Error en messages.upsert:', e.message);
    }
  });

  sock.ev.on('connection.update', (u) => {
    console.log('[DEBUG] CONNECTION UPDATE:', JSON.stringify(u));
    if (u.lastDisconnect) {
      console.log('[DEBUG] LAST DISCONNECT:', JSON.stringify(u.lastDisconnect));
    }
  });

  sock.ev.on('creds.update', () => {
    console.log('[DEBUG] Creds actualizadas');
  });

  process.on('uncaughtException', (e) => {
    console.log('[DEBUG] UNCAUGHT EXCEPTION:', e.stack || e.message);
  });

  process.on('unhandledRejection', (e) => {
    console.log('[DEBUG] UNHANDLED REJECTION:', e?.stack || e?.message || e);
  });

  return sock;
}
