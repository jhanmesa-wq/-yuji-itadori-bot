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
import { findPlugin, stash } from '../../lib/pluginfs.js'
import { walk, removePlugin } from '../../lib/loader.js'

export default {
  cmd: ['delplugin', 'dfp'],
  tags: ['owner'],
  help: ['delplugin <nama> (dfp)'],
  owner: true,
  async run(ctx) {
    const p = ctx.prefixes[0]
    if (!ctx.args[0]) return ctx.reply(`Pakai: ${p}${ctx.command} <nama atau kategori/nama>\nContoh: ${p}${ctx.command} tools/calc`)
    const r = findPlugin(ctx.args[0], walk())
    if (!r) return ctx.reply(`❌ Plugin tidak ditemukan / nama ambigu. Cek ${p}listplugin.`)
    const bak = stash(r.rel)
    fs.rmSync(r.full, { force: true })
    removePlugin(r.rel)
    return ctx.reply(`🗑 Plugin *${r.rel}* dihapus.\nSalinan disimpan di ${bak ? bak.split('/').slice(-3).join('/') : '-'}`)
  }
}
