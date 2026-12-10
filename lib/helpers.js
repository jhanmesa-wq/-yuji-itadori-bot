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

import config from '../config.js'
import fs from 'fs'
import db from './db.js'
import { getContentType, generateWAMessageFromContent, prepareWAMessageMedia, proto } from './baileys.js'
import ui from './ui.js'

const SC = 'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'
export const sc = (t = '') =>
  String(t).replace(/[a-z]/gi, (c) => SC[c.toLowerCase().charCodeAt(0) - 97])

export const num = (jid = '') => String(jid).split('@')[0].split(':')[0]
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export function runtime(sec) {
  sec = Math.floor(sec)
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  return [d && `${d}d`, h && `${h}h`, m && `${m}m`, `${s}s`].filter(Boolean).join(' ')
}

export async function fetchBuffer(url, timeout = 20000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  } finally {
    clearTimeout(t)
  }
}

export const isVideoUrl = (u = '') => /\.mp4(\?|#|$)/i.test(u)

// ───────────── isi pesan ─────────────
export function unwrap(message) {
  let m = message
  for (let i = 0; i < 5; i++) {
    const inner =
      m?.ephemeralMessage?.message ||
      m?.viewOnceMessage?.message ||
      m?.viewOnceMessageV2?.message ||
      m?.viewOnceMessageV2Extension?.message ||
      m?.documentWithCaptionMessage?.message ||
      m?.editedMessage?.message?.protocolMessage?.editedMessage
    if (!inner) break
    m = inner
  }
  return m
}

export function getBody(message) {
  if (!message) return ''
  const t = getContentType(message)
  const c = message[t]
  let id = ''
  if (message.interactiveResponseMessage) {
    try {
      id = JSON.parse(message.interactiveResponseMessage.nativeFlowResponseMessage.paramsJson).id
    } catch {}
  }
  return (
    message.conversation ||
    c?.text ||
    c?.caption ||
    message.buttonsResponseMessage?.selectedButtonId ||
    message.templateButtonReplyMessage?.selectedId ||
    message.listResponseMessage?.singleSelectReply?.selectedRowId ||
    id ||
    ''
  )
}

// ───────────── tampilan: adReply & fake chat ─────────────
let THUMB = null
let THUMB_URL = null

async function toJpegThumb(buf, size = 300) {
  const { createCanvas, loadImage } = await import('@napi-rs/canvas')
  const img = await loadImage(buf)
  const s = Math.min(size / img.width, size / img.height, 1)
  const w = Math.max(1, Math.round(img.width * s))
  const h = Math.max(1, Math.round(img.height * s))
  const c = createCanvas(w, h)
  const x = c.getContext('2d')
  x.fillStyle = '#000'
  x.fillRect(0, 0, w, h)
  x.drawImage(img, 0, 0, w, h)
  return c.toBuffer('image/jpeg', 70)
}

// Dipanggil sekali saat start: siapkan thumbnail kecil untuk kartu adReply.
export async function preloadThumb() {
  try {
    const url = config.menuThumb || (isVideoUrl(config.menuMedia) ? null : config.menuMedia)
    let buf = url ? await getMedia(url) : null
    if (!buf && config.characterWelcome && fs.existsSync(config.characterWelcome)) buf = fs.readFileSync(config.characterWelcome)
    if (!buf) return false
    THUMB = await toJpegThumb(buf)
    THUMB_URL = url
    return true
  } catch (e) {
    ui.warn('thumbnail gagal dibuat:', e.message)
    return false
  }
}

export function adContext({ large = true } = {}) {
  const c = {}
  if (config.adReply) {
    c.externalAdReply = {
      title: config.botName,
      body: 'ᴄᴏᴅᴇᴅ ʙʏ ɢᴀᴛɪᴛᴏ',
      sourceUrl: config.channel.url,
      mediaType: 1,
      renderLargerThumbnail: large,
      showAdAttribution: false,
      ...(THUMB ? { thumbnail: THUMB } : {}),
      ...(THUMB_URL ? { thumbnailUrl: THUMB_URL } : {})
    }
  }
  return c
}

export function fakeQuoted() {
  const type = config.fakeChat
  if (!type || type === 'none') return undefined
  const name = config.botName
  const owner = config.owner?.[0]?.number || '0'
  const key = {
    fromMe: false,
    participant: '0@s.whatsapp.net',
    remoteJid: 'status@broadcast',
    id: 'YUJI' + Date.now()
  }
  if (type === 'troli') {
    return {
      key,
      message: {
        orderMessage: {
          itemCount: 2026,
          status: 1,
          surface: 1,
          message: name,
          orderTitle: name,
          sellerJid: '0@s.whatsapp.net'
        }
      }
    }
  }
  const vcard =
    type === 'verif'
      ? `BEGIN:VCARD\nVERSION:3.0\nN:;${name};;;\nFN:${name}\nORG:${name}\nitem1.TEL;waid=${owner}:+${owner}\nitem1.X-ABLabel:Ponsel\nX-WA-BIZ-DESCRIPTION:WhatsApp Bot\nX-WA-BIZ-NAME:${name}\nEND:VCARD`
      : `BEGIN:VCARD\nVERSION:3.0\nN:;${name};;;\nFN:${name}\nitem1.TEL;waid=${owner}:+${owner}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`
  return { key, message: { contactMessage: { displayName: name, vcard } } }
}

// ───────────── button ─────────────
// Format button milik kita:
//  { id, text }                      → quick reply
//  { url, text }                     → buka link
//  { list: { sections }, text }      → pilihan list
function toInteractive(buttons = []) {
  return buttons.map((b) => {
    if (b.url)
      return {
        name: 'cta_url',
        buttonParamsJson: JSON.stringify({ display_text: b.text, url: b.url, merchant_url: b.url })
      }
    if (b.list)
      return {
        name: 'single_select',
        buttonParamsJson: JSON.stringify({ title: b.text, sections: b.list.sections })
      }
    return {
      name: 'quick_reply',
      buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id })
    }
  })
}

const toLegacy = (buttons = []) =>
  buttons
    .filter((b) => b.id)
    .slice(0, 3)
    .map((b) => ({ buttonId: b.id, buttonText: { displayText: b.text }, type: 1 }))

// Media diunduh sekali lalu disimpan di memori → tidak bergantung pada hosting gambar saat kirim.
const mediaCache = new Map()
export async function getMedia(url) {
  if (!url) return null
  if (mediaCache.has(url)) return mediaCache.get(url)
  try {
    const buf = await fetchBuffer(url, 25000)
    mediaCache.set(url, buf)
    return buf
  } catch (e) {
    ui.warn(`gagal unduh media: ${e.message}`)
    return null
  }
}
const src = (x) => (Buffer.isBuffer(x) ? x : { url: x })

// airich: label AI pada pesan. Hanya dipakai bila diminta (o.airich) karena node tambahan
// bisa membuat pesan button tidak terkirim.
export const airichNodes = () => [{ tag: 'bot', attrs: { biz_bot: '1' } }]
// Pengiriman native flow lewat relay: cara yang dipakai fork Baileys supaya button benar-benar tampil.
// Grup: node biz. Chat pribadi: node biz + bot (juga memunculkan label AI / airich).
async function viaRelay(sock, jid, o, opts, wrap = true) {
  if (!generateWAMessageFromContent || !proto || !prepareWAMessageMedia)
    throw new Error('library tidak menyediakan generateWAMessageFromContent/proto')
  let header = { title: '', subtitle: '', hasMediaAttachment: false }
  if (o.image || o.video) {
    const content = o.video ? { video: src(o.video), gifPlayback: true } : { image: src(o.image) }
    const p = await prepareWAMessageMedia(content, { upload: sock.waUploadToServer })
    header = { title: '', subtitle: '', hasMediaAttachment: true }
    if (p.imageMessage) header.imageMessage = p.imageMessage
    if (p.videoMessage) header.videoMessage = Object.assign(p.videoMessage, { gifPlayback: true })
  }
  const IM = proto.Message.InteractiveMessage
  const inner = {
    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
    interactiveMessage: IM.create({
      header: IM.Header.create(header),
      body: IM.Body.create({ text: o.text || '' }),
      footer: IM.Footer.create({ text: o.footer || '' }),
      nativeFlowMessage: IM.NativeFlowMessage.create({ buttons: toInteractive(o.buttons), messageParamsJson: '' }),
      contextInfo: o.contextInfo
    })
  }
  const content = wrap ? { viewOnceMessage: { message: inner } } : inner
  const msg = generateWAMessageFromContent(jid, content, { userJid: sock.user.id, quoted: opts.quoted })
  const nodes = [
    {
      tag: 'biz',
      attrs: {},
      content: [
        {
          tag: 'interactive',
          attrs: { type: 'native_flow', v: '1' },
          content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
        }
      ]
    }
  ]
  if (!jid.endsWith('@g.us')) nodes.push({ tag: 'bot', attrs: { biz_bot: '1' } })
  await sock.relayMessage(jid, msg.message, { messageId: msg.key.id, additionalNodes: nodes })
  return msg
    }
  

export const buttonMode = () => db.data.settings.buttonMode || config.buttonMode || 'auto'

export async function sendButtons(sock, jid, o, opts = {}) {
  const media = o.video ? 'video' : o.image ? 'image' : null
  const base = {}
  if (o.video) Object.assign(base, { video: src(o.video), gifPlayback: true })
  else if (o.image) base.image = src(o.image)
  const textKey = media ? 'caption' : 'text'
  const common = { ...base, [textKey]: o.text, footer: o.footer, contextInfo: o.contextInfo }

  const S = {
    relay: () => viaRelay(sock, jid, o, opts),
    relay2: () => viaRelay(sock, jid, o, opts, false),
    lib: () => sock.sendMessage(jid, { ...common, interactiveButtons: toInteractive(o.buttons) }, opts),
    legacy: () => {
      const l = toLegacy(o.buttons)
      if (!l.length) throw new Error('tidak ada button quick reply')
      return sock.sendMessage(jid, { ...common, buttons: l, headerType: media ? 4 : 1 }, opts)
    },
    plain: () =>
      sock.sendMessage(
        jid,
        { ...base, [textKey]: `${o.text}${o.footer ? '\n\n' + o.footer : ''}`, contextInfo: o.contextInfo },
        opts
      )
  }
  const mode = buttonMode()
  const order =
    { auto: ['relay', 'relay2', 'lib', 'legacy', 'plain'], relay: ['relay', 'plain'], lib: ['lib', 'plain'], legacy: ['legacy', 'plain'], text: ['plain'] }[mode] ||
    ['relay', 'lib', 'legacy', 'plain']

  let last
  for (const name of order) {
    try {
      const r = await S[name]()
      if (name === 'plain' && mode !== 'text') ui.warn('button gagal, menu dikirim tanpa button')
      else ui.info(`pesan dikirim (mode ${name})`)
      return r
    } catch (e) {
      ui.warn(`kirim ${name} gagal: ${e.message}`)
      last = e
    }
  }
  throw last
}

export const sendButtonsVia = async (sock, jid, o, opts, name) => {
  // dipakai buttontest: paksa satu strategi saja
  const saved = db.data.settings.buttonMode
  db.data.settings.buttonMode = name === 'plain' ? 'text' : name
  try {
    return await sendButtons(sock, jid, o, opts)
  } finally {
    db.data.settings.buttonMode = saved
  }
}

// kirim media + caption tanpa button
export async function sendMedia(sock, jid, o, opts = {}) {
  const content = o.video
    ? { video: src(o.video), gifPlayback: true, caption: o.text, contextInfo: o.contextInfo }
    : { image: src(o.image), caption: o.text, contextInfo: o.contextInfo }
  return sock.sendMessage(jid, content, o.airich ? { ...opts, additionalNodes: airichNodes() } : opts)
}
