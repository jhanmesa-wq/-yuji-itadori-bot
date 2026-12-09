// ⚙️ CONFIG - ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ
// Cambia según lo que necesites.

export default {
  botName: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
  sessionName: 'session',

  // Inicio de sesión SOLO por código de emparejamiento.
  // Pon el número del bot aquí (ejemplo: '628xxxxxxxxxx'). Si está vacío, el número se pedirá en la consola.
  pairingNumber: '5193272408ghh5947',

  // Owner del bot (cámbialo por tu número)
  owner: [{ number: '5197q2334tth085947', name: 'Owner' }],

  prefix: ['.', '!', '#', '/'],
  mode: 'public', // 'public' | 'self'

  // Multimedia del menú. Si termina en .mp4 se envía como video gifPlayback
  menuMedia: 'https://u.pone.rs/qkuvwaeq.jpg',
  menuAudio: 'https://u.pone.rs/ezptfxxo.mp3',
  sendMenuAudio: true,

  // Apariencia
  useButtons: true, // menú con botones (interactivo)
  airich: false, // marca AI rich en las respuestas de texto normal (opcional). El menú con botones en chat privado automáticamente lleva etiqueta AI.
  // Modo de botones: 'text' (seguro, el menú siempre aparece) | 'relay' | 'lib' | 'legacy' | 'auto'.
  // Busca el que funcione con .buttontest y luego configúralo con .setbutton relay|lib|legacy
  buttonMode: 'auto',
  adReply: true, // miniatura grande (externalAdReply)
  fakeChat: 'verif', // 'kontak' | 'troli' | 'verif' | 'none'

  channel: {
    name: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
    url: 'https://whatsapp.com/channel/0029Vb8VtwW3wtbAWrhIo01Z'
  },

  // Canvas de Bienvenida / Despedida (imagen del personaje, PNG transparente)
  characterWelcome: './assets/yuji-welcome.png',
  characterGoodbye: './assets/yuji-goodbye.png',

  // Reacción con sticker de Yuji (automática cuando hay una palabra clave, o con el comando .yuji)
  reaction: true,
  reactionSticker: './assets/yuji-react.webp',
  reactionTriggers: ['yuji', 'itadori', 'makasih', 'mantap', 'semangat'],
  reactionCooldown: 60, // segundos por chat

  // Panel Pterodactyl
  cpanel: {
    domain: '', // https://panel.domainkamu.com
    apikey: '', // PTLA (application api key)
    capikey: '', // PTLC (client api key)
    nest: 5,
    egg: 15,
    location: 1,
    // números de reseller que pueden crear panel (además del owner)
    resellers: []
  },

  messages: {
    wait: '⏳ Espera un momento...',
    owner: '❌ Esta función es solo para *Owner*.',
    group: '❌ Esta función solo se puede usar en *Grupos*.',
    private: '❌ Esta función solo se puede usar en *Chat Privado*.',
    admin: '❌ Esta función es solo para *Admins del Grupo*.',
    botAdmin: '❌ Haz al bot *Admin* primero.'
  }
}
