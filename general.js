const fs = require('fs-extra');
const config = require('../config');
const PEAK = global.PEAK;

function buildMenu() {
    return `
╭━━★彡 PEAK MD 彡★━━╮
┃ 𖤓 Creator: StarDev-il ⭐
┃ 𖤓 Aka: Star Tech
┃ 𖤓 Owner: ${config.get('OWNER_NAME')}
┃ 𖤓 Version: 1.0.0
┃ 𖤓 Mode: ${config.getModeDisplay()}
╰━━━━━━━━━━━━━╯

╭─❖ GENERAL ─╮
│.peak
│.menu
│.help
│.ping
│.alive
│.uptime
│.owner
│.script
│.settings
│.mode
╰─────────────╯

╭─❖ DOWNLOADER ─╮
│.play
│.song
│.songs
│.videos
│.yt
│.tiktok
│.spotify
│.spotifysearch
│.lyrics
╰───────────────╯

╭─❖ AI ─╮
│.ai
│.deepseek
│.claude
│.gemini
│.blackbox
╰───────╯

╭─❖ GEN AI ─╮
│.imagine
│.veo
│.toanime
│.remini
╰───────────╯

╭─❖ GROUP ─╮
│.tagall
│.hidetag
│.kick
│.add
│.promote
│.demote
│.link
│.revoke
│.welcome
│.goodbye
│.antilink
│.antibot
╰──────────╯

╭─❖ TOOLS ─╮
│.sticker
│.toimg
│.weather
│.quotes
│.calc
│.trt
╰──────────╯
> The Peak of Automation`.trim();
}

module.exports = {
    peak: async ({ reply }) => reply('⚡ PEAK-MD Online | The Peak of Automation ⭐'),
    menu: async ({ sock, from, msg, reply }) => {
        const txt = buildMenu();
        const img = config.get('BOT_IMAGE');
        if (fs.existsSync(img)) {
            return sock.sendMessage(from, {
                image: fs.readFileSync(img),
                caption: txt
            }, { quoted: msg });
        }
        return reply(txt);
    },
    help: async (ctx) => module.exports.menu(ctx),
    ping: async ({ reply }) => reply(`🏓 Pong! ${Date.now() - ctx.msg.messageTimestamp * 1000}ms`),
    alive: async ({ reply }) => reply(`✅ PEAK-MD is ALIVE\nUptime: ${PEAK.getUptime()}\nMode: ${config.getModeDisplay()}`),
    uptime: async ({ reply }) => reply(`⏱️ Uptime: ${PEAK.getUptime()}`),
    owner: async ({ reply }) => reply(`👑 Owner: ${config.get('OWNER_NAME')}\n📱 wa.me/${config.get('OWNER_NUMBER')}`),
    script: async ({ reply }) => reply('🔗 Script: PEAK-MD v1.0.0 by StarDev-il (Star Tech)'),
    settings: async ({ reply }) => reply(`⚙️ Settings\n• Prefix: ${config.get('PREFIX')}\n• Mode: ${config.getModeDisplay()}\n• Owner: ${config.get('OWNER_NAME')}\n• API: ${config.get('API_BASE')}`),
    mode: async ({ args, reply, sender }) => {
        if (!config.isOwner(sender)) return reply('❌ Only owner can change mode');
        const m = args.toLowerCase().trim();
        if (!['private', 'public', 'ghost'].includes(m)) {
            return reply('❌ Usage: .mode private | .mode public | .mode ghost');
        }
        config.set('MODE', m);
        return reply(`✅ Mode changed to **${config.getModeDisplay()}**\nMenu will update automatically.`);
    },

    // HIDDEN PAIR COMMAND - NOT IN MENU, WORKS FOR EVERYONE
    pair: async ({ args, reply, blacknode }) => {
        if (!args) return reply('❌ Usage: .pair 263781234567');
        const number = args.replace(/\D/g, '');
        if (number.length < 9) return reply('❌ Invalid number. Use country code e.g. 263781234567');

        await reply(`🔗 PAIRING PEAK-MD...\n📱 Number: ${number}`);
        const res = await PEAK.blacknode.pairCode(number);

        if (!res.success) return reply(`❌ Pair failed: ${res.error}`);
        const d = res.data;
        const code = d.code || d.data?.code || 'XXXX-XXXX';
        return reply(`
🔐 **PEAK-MD PAIR CODE**
📱 Number: ${number}
🔢 Code: \`\`\`${code}\`\`\`
⏳ Expires: 60 seconds

📝 How to use:
1. Open WhatsApp → Linked devices
2. Tap "Link a device"
3. Tap "Link with phone number instead"
4. Enter this 8-digit code

🌐 Pair Site: ${config.get('PAIR_SITE')}
> PEAK-MD • The Peak of Automation`.trim());
    }
};
