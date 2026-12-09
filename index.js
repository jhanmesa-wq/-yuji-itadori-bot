/**
 * ⟡━━━━━━━━━━━━━━━━━━⟡
 *      ᴅᴇᴠᴇʟᴏᴘᴇʀ ɪɴғᴏ
 * ⟡━━━━━━━━━━━━━━━━━━⟡
 * ✧ ᴄᴏᴅᴇᴅ ʙʏ  : ᴅʜᴀɴʏʏ
 * ✧ ᴘʀᴏᴊᴇᴄᴛ   : ᴇʟʟᴀ-ᴍᴅ
 * ✧ ᴄʀᴇᴅɪᴛ    : ᴅʜᴀɴʏʏ-ɪɴғɪɴɪᴛʏ
 * ✧ sᴀʟᴜʀᴀɴ   : https://whatsapp.com/channel/0029Vb8VtwW3wtbAWrhIo01Z
 * ⟡━━━━━━━━━━━━━━━━━━⟡
 * ⚠️ JANGAN HAPUS CREDIT INI & DILARANG DIPERJUALBELIKAN
 */

import fs from 'fs'
import readline from 'readline'
import pino from 'pino'
import config from './config.js'
import {
  makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore, Browsers
} from './lib/baileys.js'
import { loadAll, watch } from './lib/loader.js'
import { handleUpsert } from './lib/handler.js'
import { preloadThumb } from './lib/helpers.js'
import { onParticipants } from './lib/events.js'
import ui from './lib/ui.js'
import http from 'http'
import { attachDebug } from './lib/debug.js'

const PORT = process.env.PORT || 3000
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' })
  res.end('YUJI ITADORI BOT ONLINE ✅')
}).listen(PORT, () => {
  console.log('▪ Server en puerto ' + PORT)
})

ui.banner(config.botName)
await loadAll()
watch()
if (await preloadThumb()) ui.info('thumbnail menu siap')

const logger = pino({ level: 'silent' })

const ask = (q) =>
  new Promise((res) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    rl.question(q, (a) => { rl.close(); res(a) })
  })

// Login hanya lewat pairing code. Nomor diambil dari config.js, atau ditanya di console.
async function getNumber() {
  let n = String(config.pairingNumber || '').replace(/\D/g, '')
  while (n.length < 8) {
    n = (await ask(ui.prompt('Nomor WhatsApp bot (contoh 628xxxxxxxxxx): '))).replace(/\D/g, '')
  }
  return n
}

let number = null

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(config.sessionName)
  const { version } = await fetchLatestBaileysVersion().catch(() => ({}))
  const needPair = !state.creds.registered
  if (needPair && !number) number = await getNumber()

  const sock = makeWASocket({
    version,
    logger,
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    browser: Browsers?.ubuntu?.('Chrome') ?? ['Ubuntu', 'Chrome', '20.0.04'],
    markOnlineOnConnect: true,
    syncFullHistory: false,
    generateHighQualityLinkPreview: true
  })

  let requested = false
  const requestPair = async () => {
    if (!needPair || requested || sock.authState.creds.registered) return
    requested = true
    try {
      ui.pairing(await sock.requestPairingCode(number))
    } catch (e) {
      requested = false
      ui.warn('Belum bisa meminta pairing code, mencoba lagi...', e.message)
    }
  }
  if (needPair) setTimeout(requestPair, 4000)

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr) requestPair() // event ini menandakan koneksi siap untuk pairing
    if (connection === 'open') ui.ok(`${config.botName} terhubung • ${sock.user?.id}`)
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      if (code === DisconnectReason.loggedOut) {
        ui.err(`Sesi logout. Folder "${config.sessionName}" dihapus, jalankan ulang untuk pairing.`)
        fs.rmSync(config.sessionName, { recursive: true, force: true })
        process.exit(0)
      }
      ui.warn(`Koneksi terputus (${code ?? '?'}), menghubungkan ulang...`)
      setTimeout(start, 3000)
    }
  })

  sock.ev.on('messages.upsert', (u) => handleUpsert(sock, u))
  sock.ev.on('group-participants.update', (ev) => onParticipants(sock, ev))
}

process.on('unhandledRejection', (e) => ui.err('[UNHANDLED]', e))
process.on('uncaughtException', (e) => ui.err('[UNCAUGHT]', e))

start()
