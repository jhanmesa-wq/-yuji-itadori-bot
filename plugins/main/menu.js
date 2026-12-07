
// 📜 MENU - imagen/mp4 (gifPlayback) + audio, botones, lista de categorías
import config from '../../config.js'
import { DEV } from '../../lib/.core/guard.js'
import { isVideoUrl, getMedia } from '../../lib/helpers.js'
import ui from '../../lib/ui.js'

const META = {
  main: { icon: '✦', desc: 'Menú e info del bot' },
  owner: { icon: '👑', desc: 'Solo para el owner del bot' },
  group: { icon: '👥', desc: 'Administrar grupo' },
  tools: { icon: '🛠', desc: 'Herramientas' },
  cpanel: { icon: '🖥', desc: 'Panel Pterodactyl' }
}
const ORDER = Object.keys(META)
const rank = (k) => (ORDER.includes(k) ? ORDER.indexOf(k) : 99)

function categories(plugins) {
  const cats = {}
  for (const p of plugins.values()) {
    if (!p.run || p.hidden) continue
    const cat = p.category || p.tags?.[0] || 'main'
    ;(cats[cat] ||= []).push(...(p.help || p.cmd?.slice(0, 1) || []))
  }
  return Object.fromEntries(Object.entries(cats).sort((a, b) => rank(a[0]) - rank(b[0])))
}

const block = (title, items, prefix) =>
  `╭─「 ${ctxTitle(title)} 」\n` + items.map((i) => `│ ◦ ${prefix}${i}`).join('\n') + `\n╰──────────────\n`

const SMALL = { main: 'ᴍᴀɪɴ', owner: 'ᴏᴡɴᴇʀ', group: 'ɢʀᴜᴘᴏ', tools: 'ᴛᴏᴏʟs', cpanel: 'ᴄᴘᴀɴᴇʟ' }
const ctxTitle = (t) => SMALL[t] || t.toUpperCase()

function header(ctx) {
  return (
    `╭─「 ${config.botName} 」\n` +
    `│ ✧ ʜᴏʟᴀ    : @${ctx.sender}\n` +
    `│ ✧ ᴍᴏᴅᴏ    : ${config.mode}\n` +
    `│ ✧ ᴘʀᴇғɪᴊᴏ : ${ctx.prefixes.join(' ')}\n` +
    `│ ✧ ᴛɪᴇᴍᴘᴏ ᴀᴄᴛɪᴠᴏ : ${ctx.runtime(process.uptime())}\n` +
    `╰──────────────\n\n`
  )
}

async function show(ctx, text, withAudio) {
  const { sock, chat, fake } = ctx
  const p0 = ctx.prefixes[0]
  const cats = categories(ctx.plugins)
  const buttons = [
    {
      text: '☰ Elegir Categoría',
      list: {
        sections: [
          {
            title: 'Categoría de Menú',
            rows: Object.keys(cats).map((c) => ({
              header: META[c]?.icon || '✧',
              title: c.toUpperCase(),
              description: META[c]?.desc || `Menú ${c}`,
              id: `${p0}menu ${c}`
            }))
          }
        ]
      }
    },
    { id: `${p0}allmenu`, text: '📜 Todo el Menú' },
    { url: config.channel.url, text: '📢 Canal' }
  ]

  // El media se descarga una sola vez (cache); si falla el menú igual se envía sin imagen
  const buf = await getMedia(config.menuMedia)
  const media = buf ? (isVideoUrl(config.menuMedia) ? { video: buf } : { image: buf }) : {}
  const payload = {
    ...media,
    text,
    footer: DEV.short,
    contextInfo: { mentionedJid: [ctx.senderJid], ...ctx.adContext({ large: false }) },
    buttons
  }
  const opts = { quoted: fake || ctx.m }

  try {
    if (config.useButtons) await ctx.sendButtons(sock, chat, payload, opts)
    else if (buf) await ctx.sendMedia(sock, chat, payload, opts)
    else await sock.sendMessage(chat, { text, mentions: [ctx.senderJid] }, opts)
  } catch (e) {
    ui.err('Error al enviar el menú:', e.message)
    await sock.sendMessage(chat, { text, mentions: [ctx.senderJid] }, { quoted: ctx.m })
  }

  if (withAudio && config.sendMenuAudio && config.menuAudio) {
    try {
      const audio = await getMedia(config.menuAudio)
      await sock.sendMessage(chat, { audio: audio || { url: config.menuAudio }, mimetype: 'audio/mpeg', ptt: false }, opts)
    } catch (e) {
      ui.warn('Audio del menú falló:', e.message)
    }
  }
}

export default {
  cmd: ['menu', 'help', 'start', 'allmenu'],
  tags: ['main'],
  help: ['menu', 'menu <categoria>', 'allmenu', 'dev'],
  async run(ctx) {
    const p0 = ctx.prefixes[0]
    const cats = categories(ctx.plugins)

    if (ctx.command === 'allmenu') {
      let t = header(ctx)
      for (const [c, items] of Object.entries(cats)) t += block(c, [...new Set(items)], p0) + '\n'
      return show(ctx, t + DEV.warning, true)
    }

    const want = ctx.args[0]?.toLowerCase()
    if (want && cats[want]) {
      const t = header(ctx) + `${META[want]?.icon || '✧'} _${META[want]?.desc || want}_\n\n` + block(want, [...new Set(cats[want])], p0) + `\n${DEV.warning}`
      return show(ctx, t, false)
    }

    let t = header(ctx) + `╭─「 ʟɪsᴛᴀ ᴅᴇʟ ᴍᴇɴᴜ 」\n`
    for (const c of Object.keys(cats)) t += `│ ${META[c]?.icon || '✧'} ${p0}menu ${c}  _(${new Set(cats[c]).size})_\n`
    t += `│ 📜 ${p0}allmenu\n│ 👤 ${p0}dev\n╰──────────────\n\n`
    t += `ᴇʟɪɢᴇ ᴜɴᴀ ᴄᴀᴛᴇɢᴏʀɪᴀ ᴇɴ ᴇʟ ʙᴏᴛᴏ́ɴ ᴏ ᴇsᴄʀɪʙᴇ ᴇʟ ᴄᴏᴍᴀɴᴅᴏ.\n\n${DEV.warning}`
    return show(ctx, t, true)
  }
          }
