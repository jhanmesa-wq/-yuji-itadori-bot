
export default {
  cmd: ['tr', 'translate'],
  tags: ['tools'],
  help: ['tr <kode bahasa> <teks>'],
  async run(ctx) {
    const lang = ctx.args[0]
    const text = ctx.argText.slice(lang?.length || 0).trim()
    if (!lang || !text) return ctx.reply('Contoh: .tr en selamat pagi')
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(text)}`)
    const j = await res.json()
    return ctx.reply(`🌐 ${j[0].map((x) => x[0]).join('')}`)
  }
}
