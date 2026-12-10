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

import { sendButtonsVia } from '../../lib/helpers.js'

export default {
  cmd: ['buttontest', 'tesbutton'],
  tags: ['owner'],
  help: ['buttontest'],
  owner: true,
  async run(ctx) {
    const p = ctx.prefixes[0]
    const buttons = [
      { id: `${p}ping`, text: '🏓 Ping' },
      { id: `${p}runtime`, text: '⏱ Runtime' },
      { url: ctx.config.channel.url, text: '📢 Saluran' }
    ]
    const report = []
    for (const mode of ['relay', 'lib', 'relay2', 'legacy']) {
      try {
        await sendButtonsVia(ctx.sock, ctx.chat, { text: `Tes button: *${mode}*\nKalau tombol di bawah muncul, pakai mode ini.`, footer: 'buttontest', buttons }, { quoted: ctx.m }, mode)
        report.push(`• ${mode}: terkirim`)
      } catch (e) {
        report.push(`• ${mode}: GAGAL (${e.message})`)
      }
      await ctx.sleep(1200)
    }
    return ctx.reply(`🔘 *Hasil tes*\n${report.join('\n')}\n\nPesan mana yang punya tombol? Pasang dengan:\n${p}setbutton <relay|lib|legacy>`)
  }
}
