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

// 🎭 REAKSI STIKER - bot membalas dengan stiker Yuji
import fs from 'fs'
import path from 'path'
import config from '../../config.js'

const cooldown = new Map()
let cache = null

const stickerBuffer = () => {
  if (cache) return cache
  const p = path.resolve(config.reactionSticker || './assets/yuji-react.webp')
  if (!fs.existsSync(p)) return null
  return (cache = fs.readFileSync(p))
}

async function sendSticker(ctx) {
  const buf = stickerBuffer()
  if (!buf) return false
  await ctx.sock.sendMessage(ctx.chat, { sticker: buf }, { quoted: ctx.fake || ctx.m })
  return true
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export default {
  cmd: ['yuji', 'stiker'],
  tags: ['main'],
  help: ['yuji'],

  // reaksi otomatis: kata pemicu di chat → stiker (ada jeda per chat)
  async before(ctx) {
    if (!config.reaction || ctx.command || ctx.fromMe || !ctx.body) return false
    const text = ctx.body.toLowerCase()
    const hit = (config.reactionTriggers || []).some((k) => new RegExp(`(^|\\s)${esc(k.toLowerCase())}(\\s|$|[!?.,])`).test(text))
    if (!hit) return false
    const last = cooldown.get(ctx.chat) || 0
    if (Date.now() - last < (config.reactionCooldown ?? 60) * 1000) return false
    cooldown.set(ctx.chat, Date.now())
    try {
      await sendSticker(ctx)
    } catch (e) {
      console.error('[REAKSI]', e.message)
    }
    return false // jangan blok plugin lain
  },

  async run(ctx) {
    const ok = await sendSticker(ctx)
    if (!ok) await ctx.reply('⚠️ File stiker tidak ditemukan di assets/yuji-react.webp')
  }
}
