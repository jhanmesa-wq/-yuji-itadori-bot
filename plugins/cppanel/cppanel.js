export default {
  cmd: ['cpanel', 'cp'],
  tags: ['cpanel'],
  help: ['cpanel'],
  async run(ctx) {
    const p = ctx.prefixes[0]
    return ctx.reply(
      `🖥 *CPANEL*\n\n• ${p}1gb user … ${p}10gb user\n• ${p}unli user\n• ${p}createpanel user,ram(1-10|unli),51xxxxxxxxx\n` +
        `• ${p}listpanel / ${p}listusr\n• ${p}delpanel id / ${p}delusr id (owner)\n\nLos datos de la cuenta se envían por chat privado.\nReseller: el owner usa ${p}addreseller.`
    )
  }
}
