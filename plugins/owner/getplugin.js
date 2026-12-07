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
import { findPlugin } from '../../lib/pluginfs.js'
import { walk } from '../../lib/loader.js'

export default {
  cmd: ['getplugin', 'gp'],
  tags: ['owner'],
  help: ['getplugin <nama> (gp)'],
  owner: true,
  async run(ctx) {
    const p = ctx.prefixes[0]
    const files = walk()
    if (!ctx.args[0]) return ctx.reply(`Pakai: ${p}${ctx.command} <nama atau kategori/nama>\n\n` + files.map((f) => '• ' + f.replace(/\.js$/, '')).join('\n'))
    const r = findPlugin(ctx.args[0], files)
    if (!r) return ctx.reply(`❌ Plugin tidak ditemukan / nama ambigu. Cek ${p}listplugin.`)
    await ctx.sock.sendMessage(
      ctx.chat,
      { document: fs.readFileSync(r.full), mimetype: 'application/javascript', fileName: r.rel.split('/').pop() },
      { quoted: ctx.m }
    )
  }
}
