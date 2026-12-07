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

const OK = /^[0-9+\-*/().%\s^]+$/

export default {
  cmd: ['calc', 'hitung'],
  tags: ['tools'],
  help: ['calc <rumus>'],
  async run(ctx) {
    if (!ctx.argText || !OK.test(ctx.argText)) return ctx.reply('Contoh: .calc (5+3)*2\nHanya angka dan + - * / % ^ ( )')
    try {
      const r = Function(`"use strict"; return (${ctx.argText.replace(/\^/g, '**')})`)()
      if (!Number.isFinite(r)) throw new Error('hasil tidak valid')
      return ctx.reply(`🧮 ${ctx.argText} = *${r}*`)
    } catch {
      return ctx.reply('❌ Rumus tidak valid.')
    }
  }
}
