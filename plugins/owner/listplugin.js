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

import { walk, plugins } from '../../lib/loader.js'

export default {
  cmd: ['listplugin', 'lp', 'plugins'],
  tags: ['owner'],
  help: ['listplugin (lp)'],
  owner: true,
  async run(ctx) {
    const groups = {}
    for (const f of walk()) {
      const dir = f.includes('/') ? f.split('/')[0] : '(root)'
      const p = plugins.get(f)
      const cmds = p?.cmd?.length ? p.cmd.map((c) => ctx.prefixes[0] + c).join(' ') : p?.before ? '(hook)' : '⚠️ gagal dimuat'
      ;(groups[dir] ||= []).push(`• ${f.split('/').pop()} → ${cmds}`)
    }
    const total = Object.values(groups).reduce((a, b) => a + b.length, 0)
    let t = `🧩 *Daftar Plugin* (${total} file)\n`
    for (const [d, l] of Object.entries(groups)) t += `\n📁 *${d}* (${l.length})\n${l.join('\n')}\n`
    t += `\nGet: ${ctx.prefixes[0]}gp <nama> • Simpan: ${ctx.prefixes[0]}sfp <kategori/nama> • Ganti: ${ctx.prefixes[0]}gtp <nama> • Hapus: ${ctx.prefixes[0]}dfp <nama>`
    return ctx.reply(t)
  }
}
