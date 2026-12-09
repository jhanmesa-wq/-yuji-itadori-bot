// ⚙️ CONFIG - ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ
// Cámbialo según lo que necesites.

export default {
  botName: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
  // Las credenciales de WhatsApp se almacenan en MongoDB.
  maxSessions: Number(process.env.MAX_SESSIONS || 25),

  // Apariencia del panel web. Las imágenes se cambian pegando URLs aquí.
  web: {
    backgroundUrl: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1920&q=85',
    titleImageUrl: '',
    connectButtonImageUrl: '',
    title: 'YUJI ITADORI',
    subtitle: 'Conecta tu WhatsApp mediante código'
  },

  // Los números se introducen desde el panel web; no se solicita código en deploy.

  // Owner del bot (cambia con tu número)
  owner: [{ number: '51934085947', name: 'Owner' }],

  prefix: ['.', '!', '#', '/'],
  mode: 'public', // 'public' | 'self'

  // Media del menú. Si termina en .mp4 se envía como video gifPlayback
  menuMedia: 'https://u.pone.rs/qkuvwaeq.jpg',
  menuAudio: 'https://u.pone.rs/ezptfxxo.mp3',
  sendMenuAudio: true,

  // Apariencia
  useButtons: true, // menú con botones (interactivo)
  airich: false, // etiqueta AI rich en respuestas de texto normal (opcional). El menú con botones en chat privado sale automáticamente con etiqueta AI.
  // Modo botón: 'text' (seguro, el menú siempre aparece) | 'relay' | 'lib' | 'legacy' | 'auto'.
  // Busca el que funcione con .buttontest y luego ponlo con .setbutton relay|lib|legacy
  buttonMode: 'text',
  adReply: true, // miniatura grande (externalAdReply)
  fakeChat: 'verif', // 'kontak' | 'troli' | 'verif' | 'none'

  channel: {
    name: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
    url: 'https://whatsapp.com/channel/0029VbA9aKU89inZi0Ia0T0A'
  },

  // Canvas de bienvenida / despedida (imagen del personaje, PNG transparente)
  characterWelcome: './assets/yuji-welcome.png',
  characterGoodbye: './assets/yuji-goodbye.png',
web: {
  title: 'YUJI ITADORI',
  subtitle: 'CREA TU PROPIO BOT DE WHATSAPP',

  // Fondo configurable mediante URL
  backgroundUrl: 'https://TU-IMAGEN-DE-FONDO.jpg',

  // Imagen que aparecerá al lado del título
  titleImageUrl: 'https://TU-LOGO.png',

  // Imagen opcional del botón
  connectButtonImageUrl: 'https://TU-IMAGEN-BOTON.png'
},

owner: [
  {
    number: process.env.BOT_OWNER_PHONE || '51934085947',
    name: 'Owner'
  }
],
  // Reacción con sticker de Yuji (automática cuando hay palabra clave, o con el comando .yuji)
  reaction: true,
  reactionSticker: './assets/yuji-react.webp',
  reactionTriggers: ['yuji', 'itadori', 'makasih', 'mantap', 'semangat'],
  reactionCooldown: 60, // segundos por chat

  // Panel Pterodactyl
  cpanel: {
    domain: '', // https://panel.tudominio.com
    apikey: '', // PTLA (application api key)
    capikey: '', // PTLC (client api key)
    nest: 5,
    egg: 15,
    location: 1,
    // números reseller que pueden crear panel (además del owner)
    resellers: []
  },

  messages: {
    wait: '⏳ Espera un momento...',
    owner: '❌ Esta función es solo para *Owner*.',
    group: '❌ Esta función solo se puede usar en *Grupo*.',
    private: '❌ Esta función solo se puede usar en *Chat Privado*.',
    admin: '❌ Esta función es solo para *Admin del Grupo*.',
    botAdmin: '❌ Haz al bot *Admin* primero.'
  }
}
