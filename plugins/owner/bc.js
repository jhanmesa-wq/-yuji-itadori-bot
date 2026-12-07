import config from '../../config.js'

export default {
  cmd: ['bc', 'broadcast'],
  tags: ['owner'],
  help: ['bc <texto>'],
  owner: true,
  async run(ctx) {
    // Si no escribiste nada después de .bc, te muestra el ejemplo
    if (!ctx.argText) return ctx.reply(`Ejemplo: ${ctx.prefixes[0]}bc hola a todos`)
    
    // Busca todos los grupos donde está el bot
    const groups = Object.keys(await ctx.sock.groupFetchAllParticipating())
    
    // Te avisa a cuántos grupos va a mandar
    await ctx.reply(`📢 Enviando a ${groups.length} grupos...`)
    
    let ok = 0
    for (const g of groups) {
      try {
        // Manda el mensaje a cada grupo
        await ctx.sock.sendMessage(g, { text: `📢 *TRANSMISIÓN*\n\n${ctx.argText}\n\n_${config.botName}_` })
        ok++
      } catch {}
      // Espera 1.5 segundos entre cada grupo para que no te baneen por spam
      await ctx.sleep(1500)
    }
    // Te da el resumen final
    return ctx.reply(`✅ Enviado a ${ok}/${groups.length} grupos.`)
  }
}
