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

import crypto from 'crypto'
import config from '../../config.js'
import { PLANS, cp, api, guardPanel } from '../../lib/ptero.js'

export default {
  cmd: ['createpanel', ...Object.keys(PLANS)],
  tags: ['cpanel'],
  help: ['1gb <user> ... 10gb <user>', 'unli <user>', 'createpanel <user>,<ram>,<nomor>'],
  async run(ctx) {
    const p = ctx.prefixes[0]
    const bad = guardPanel(ctx)
    if (bad) return ctx.reply(bad)

    let plan, user, target
    if (PLANS[ctx.command]) {
      plan = ctx.command
      ;[user, target] = ctx.argText.split(',').map((s) => s.trim())
    } else {
      const [u, r, t] = ctx.argText.split(',').map((s) => s.trim())
      user = u
      plan = (r || '').toLowerCase().replace(/^(\d+)$/, '$1gb')
      target = t
    }
    user = (user || '').toLowerCase().replace(/[^a-z0-9]/g, '')
    if (!PLANS[plan] || user.length < 3 || user.length > 16)
      return ctx.reply(`Contoh: ${p}1gb username\natau ${p}createpanel username,2,628xxx\n(username 3-16 huruf/angka)`)

    try {
      const spec = PLANS[plan]
      const dest = (target ? target.replace(/\D/g, '') : ctx.sender) + '@s.whatsapp.net'
      await ctx.reply(config.messages.wait)

      const password = crypto.randomBytes(6).toString('hex')
      const u = await api('/users', 'POST', { email: `${user}@yuji-panel.com`, username: user, first_name: user, last_name: 'Panel', language: 'en', password })
      const egg = await api(`/nests/${cp().nest}/eggs/${cp().egg}?include=variables`)
      const env = {}
      for (const v of egg.attributes.relationships?.variables?.data || []) env[v.attributes.env_variable] = v.attributes.default_value

      const s = await api('/servers', 'POST', {
        name: user,
        description: `Dibuat oleh ${config.botName}`,
        user: u.attributes.id,
        egg: cp().egg,
        docker_image: egg.attributes.docker_image,
        startup: egg.attributes.startup,
        environment: env,
        limits: { memory: spec.ram, swap: 0, disk: spec.disk, io: 500, cpu: spec.cpu },
        feature_limits: { databases: 5, backups: 5, allocations: 5 },
        deploy: { locations: [cp().location], dedicated_ip: false, port_range: [] }
      })

      await ctx.sock.sendMessage(dest, {
        text:
          `✅ *PANEL BERHASIL DIBUAT*\n\n• Domain   : ${cp().domain}\n• Username : ${user}\n• Password : ${password}\n` +
          `• Server ID: ${s.attributes.id}\n• Spec     : ${plan === 'unli' ? 'Unlimited' : plan.toUpperCase()} (RAM ${spec.ram || '∞'} MB, CPU ${spec.cpu || '∞'}%)\n\n⚠️ Simpan data ini & jangan dibagikan.\n_${config.botName}_`
      })
      return ctx.reply(dest.startsWith(ctx.sender) ? '✅ Panel dibuat, data dikirim ke chat pribadi.' : `✅ Panel dibuat, data dikirim ke wa.me/${ctx.num(dest)}`)
    } catch (e) {
      return ctx.reply(`❌ Gagal: ${e.message}`)
    }
  }
}
