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
import path from 'path'
import { resolveName, checkSyntax, getCode } from '../../lib/pluginfs.js'
import { reloadPlugin, removePlugin, plugins } from '../../lib/loader.js'

export default {
  cmd: ['saveplugin', 'sfp'],
  tags: ['owner'],
  help: ['saveplugin <kategori/nama> (sfp)'],
  owner: true,
  async run(ctx) {
    const p = ctx.prefixes[0]
    const usage =
      `💾 *Simpan plugin baru*\n\nReply kode / file .js dengan:\n${p}${ctx.command} <kategori/nama>\n` +
      `Contoh: ${p}${ctx.command} tools/halo\n(tanpa kategori → disimpan di folder plugins langsung)`
    const r = resolveName(ctx.args[0])
    if (!r) return ctx.reply(usage)
    if (fs.existsSync(r.full)) return ctx.reply(`⚠️ *${r.rel}* sudah ada. Untuk menimpa pakai ${p}gantiplugin (${p}gtp).`)
    const code = await getCode(ctx)
    if (!code) return ctx.reply(usage)
    const bad = checkSyntax(code)
    if (bad) return ctx.reply(`❌ Kode tidak valid, tidak disimpan:\n\n${bad}`)

    fs.mkdirSync(path.dirname(r.full), { recursive: true })
    fs.writeFileSync(r.full, code)
    const err = await reloadPlugin(r.rel)
    if (err) {
      fs.rmSync(r.full, { force: true })
      removePlugin(r.rel)
      return ctx.reply(`❌ Gagal dimuat, file dibatalkan:\n${err}`)
    }
    const cmds = (plugins.get(r.rel)?.cmd || []).map((c) => p + c).join(' ')
    return ctx.reply(`✅ Plugin *${r.rel}* disimpan & aktif.\nCommand: ${cmds || '(hook)'}`)
  }
}
