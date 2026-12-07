export default {
  cmd: ['demote'],
  tags: ['group'],
  help: ['demote <tag/reply>'],
  group: true,
  admin: true,
  botAdmin: true,
  async run(ctx) {
    if (!ctx.target) return ctx.reply('Tag / reply orang yang dimaksud.')
    await ctx.sock.groupParticipantsUpdate(ctx.chat, [ctx.target], 'demote')
    ctx.invalidateMeta(ctx.chat)
    return ctx.reply(`✅ demote @${ctx.num(ctx.target)} berhasil.`, { mentions: [ctx.target] })
  }
}
