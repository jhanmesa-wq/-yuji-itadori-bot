
// CONFIGURACIÓN GENERAL DE YUJI ITADORI
// Las credenciales de WhatsApp se guardan en MongoDB.

export default {
  botName: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
  maxSessions: Number(process.env.MAX_SESSIONS || 25),

  // Apariencia del panel web. Puedes cambiar las imágenes mediante URL.
  web: {
    title: process.env.WEB_TITLE || 'YUJI ITADORI',
    subtitle: process.env.WEB_SUBTITLE || 'CREA TU PROPIO BOT DE WHATSAPP',
    backgroundUrl: process.env.WEB_BACKGROUND_URL ||
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1920&q=85',
    titleImageUrl: process.env.WEB_TITLE_IMAGE_URL || '',
    connectButtonImageUrl: process.env.WEB_BUTTON_IMAGE_URL || ''
  },

  // Número principal que recibirá las notificaciones de los bots secundarios.
  owner: [
    {
      number: String(process.env.BOT_OWNER_PHONE || '51934085947').replace(/\D/g, ''),
      name: 'Owner'
    }
  ],

  prefix: ['.', '!', '#', '/'],
  mode: 'public',

  menuMedia: 'https://u.pone.rs/qkuvwaeq.jpg',
  menuAudio: 'https://u.pone.rs/ezptfxxo.mp3',
  sendMenuAudio: true,

  useButtons: true,
  airich: false,
  buttonMode: 'auto',
  adReply: true,
  fakeChat: 'verif',

  channel: {
    name: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
    url: 'https://whatsapp.com/channel/0029VbA9aKU89inZi0Ia0T0A'
  },

  characterWelcome: './assets/yuji-welcome.png',
  characterGoodbye: './assets/yuji-goodbye.png',

  reaction: true,
  reactionSticker: './assets/yuji-react.webp',
  reactionTriggers: ['yuji', 'itadori', 'makasih', 'mantap', 'semangat'],
  reactionCooldown: 60,

  cpanel: {
    domain: '',
    apikey: '',
    capikey: '',
    nest: 5,
    egg: 15,
    location: 1,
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
};
