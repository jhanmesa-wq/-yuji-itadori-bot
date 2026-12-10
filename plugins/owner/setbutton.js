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

import { buttonMode } from '../../lib/helpers.js'

const MODES = ['auto', 'relay', 'lib', 'legacy', 'relay2', 'text']

export default {
  cmd: ['setbutton'],
  tags: ['owner'],
  help: ['setbutton <auto|relay|lib|legacy|text>'],
  owner: true,
  async run(ctx) {
    const v = ctx.args[0]?.toLowerCase()
    if (!MODES.includes(v))
      return ctx.reply(
        `🔘 Mode button sekarang: *${buttonMode()}*\n\nPakai: ${ctx.prefixes[0]}setbutton <mode>\n` +
          `• auto   : coba relay → lib → legacy → teks\n• relay  : native flow via relay (disarankan)\n• lib    : interactiveButtons bawaan library\n• legacy : button lama\n• text   : tanpa button\n\nTes dulu: ${ctx.prefixes[0]}buttontest`
      )
    ctx.db.data.settings.buttonMode = v
    ctx.db.save()
    return ctx.reply(`✅ Mode button: *${v}* (tersimpan).`)
  }
}
