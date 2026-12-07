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
import { findPlugin, checkSyntax, getCode, stash } from '../../lib/pluginfs.js'
import { walk, reloadPlugin, plugins } from '../../lib/loader.js'

export default {
  cmd: ['gantiplugin', 'gtp'],
  tags: ['owner'],
  help: ['gantiplugin <nama> (gtp)'],
  owner: true,
  async run(ctx) {
    const p = ctx.prefixes[0]
    const usage = `🔁 *Ganti plugin*\n\nReply kode / file .js dengan:\n${p}${ctx.command} <nama atau kategori/nama>\nContoh: ${p}${ctx.command} tools/calc`
    if (!ctx.args[0]) return ctx.reply(usage)
    const r = findPlugin(ctx.args[0], walk())
    if (!r) return ctx.reply(`❌ Plugin tidak ditemukan / nama ambigu. Cek ${p}listplugin.`)
    const code = await getCode(ctx)
    if (!code) return ctx.reply(usage)
    const bad = checkSyntax(code)
    if (bad) return ctx.reply(`❌ Kode tidak valid, plugin lama tetap dipakai:\n\n${bad}`)

    const old = fs.readFileSync(r.full)
    const bak = stash(r.rel)
    fs.writeFileSync(r.full, code)
    const err = await reloadPlugin(r.rel)
    if (err) {
      fs.writeFileSync(r.full, old)
      await reloadPlugin(r.rel)
      return ctx.reply(`❌ Gagal dimuat, plugin lama dikembalikan:\n${err}`)
    }
    const cmds = (plugins.get(r.rel)?.cmd || []).map((c) => p + c).join(' ')
    return ctx.reply(`✅ Plugin *${r.rel}* diganti.\nCommand: ${cmds || '(hook)'}\nSalinan lama: ${bak ? bak.split('/').slice(-3).join('/') : '-'}`)
  }
}
