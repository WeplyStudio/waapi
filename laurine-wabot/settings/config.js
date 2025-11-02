const fs = require('fs')

const config = {
    owner: "-",
    botNumber: "-",
    setPair: "K1UU1212",
    thumbUrl: "https://github.com/kiuur.png",
    session: "sessions",
    status: {
        public: true,
        terminal: true,
        reactsw: false,
        botActive: true,
        typingEffect: false
    },
    message: {
        owner: "no, this is for owners only",
        group: "this is for groups only",
        admin: "this command is for admin only",
        private: "this is specifically for private chat"
    },
    settings: {
        title: "Itsjayss",
        packname: 'kagura-wabot',
        description: "this script was created by Jayss",
        author: 'https://www.itsjason.my.id',
        footer: "jayss, yes 1437`"
    },
    newsletter: {
        name: "kaguraa-wb",
        id: "120363297591152843@newsletter"
    },
    socialMedia: {
        YouTube: "https://itsjason.my.id",
        GitHub: "https://github.com/WeplyStudio",
        Telegram: "https://t.me/jasss_zip",
        ChannelWA: "https://whatsapp.com/channel/0029Vaeqym9IHphHwvXk9k1s"
    }
}

module.exports = config;

let file = require.resolve(__filename)
require('fs').watchFile(file, () => {
  require('fs').unwatchFile(file)
  console.log('\x1b[0;32m'+__filename+' \x1b[1;32mupdated!\x1b[0m')
  delete require.cache[file]
  require(file)
})
