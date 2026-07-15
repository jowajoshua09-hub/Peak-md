const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    downloadContentFromMessage,
    jidDecode,
    generateWAMessageFromContent,
    proto
} = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const pino = require('pino');
const fs = require('fs-extra');
const path = require('path');
const config = require('./config');
const modeGuard = require('./lib/modeGuard');
const blacknode = require('./lib/blacknode');

// Load all commands
const commands = {};
const cmdDir = path.join(__dirname, 'commands');
fs.readdirSync(cmdDir).filter(f => f.endsWith('.js')).forEach(file => {
    const mod = require(path.join(cmdDir, file));
    Object.entries(mod).forEach(([name, handler]) => {
        commands[name.toLowerCase()] = handler;
    });
});

const PREFIX = config.get('PREFIX');
const START_TIME = Date.now();

async function connect() {
    const { state, saveCreds } = await useMultiFileAuthState('./auth');

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' }),
        browser: ['PEAK-MD', 'Chrome', '1.0.0'],
        syncFullHistory: false,
        markOnlineOnConnect: true
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
            if (reason === DisconnectReason.loggedOut) {
                console.log('[PEAK-MD] Logged out. Delete ./auth and restart.');
                process.exit(0);
            } else {
                console.log('[PEAK-MD] Reconnecting...');
                setTimeout(connect, 3000);
            }
        } else if (connection === 'open') {
            console.log('\n✅ PEAK-MD CONNECTED | StarDev-il © 2026\n');
            await sendOwnerConnected(sock);
        }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe === false && config.isOwner(msg.key.remoteJid)) {
            // Auto-save owner pushName on any message
            if (msg.pushName && config.isOwner(msg.key.remoteJid)) {
                if (config.get('OWNER_NAME') !== msg.pushName) {
                    config.set('OWNER_NAME', msg.pushName);
                }
            }
        }
        await handleMessage(sock, msg);
    });

    return sock;
}

async function sendOwnerConnected(sock) {
    const ownerJid = config.get('OWNER_NUMBER') + '@s.whatsapp.net';
    const txt =
`Connected ✅ to PEAK
╭━━★彡 PEAK MD 彡★━━╮
┃ Owner: ${config.get('OWNER_NAME')}
┃ Mode: ${config.getModeDisplay()}
┃ Version: ${config.get('VERSION')}
┃ Status: Ready to use
╰━━━━━━━━━━━━━╯
Type .menu to start`;

    try {
        if (fs.existsSync(config.get('BOT_IMAGE'))) {
            await sock.sendMessage(ownerJid, {
                image: fs.readFileSync(config.get('BOT_IMAGE')),
                caption: txt
            });
        } else {
            await sock.sendMessage(ownerJid, { text: txt });
        }
    } catch (e) {
        console.log('[CONNECT] Could not DM owner:', e.message);
    }
}

async function handleMessage(sock, msg) {
    try {
        const body = getMessageText(msg);
        if (!body) return;

        const from = msg.key.remoteJid;
        const isGroup = from.endsWith('@g.us');
        const sender = isGroup ? msg.key.participant : from;

        // Prefix check
        if (!body.startsWith(PREFIX)) return;

        // Parse command + args
        const [cmdRaw, ...argsArr] = body.slice(PREFIX.length).trim().split(/\s+/);
        const command = cmdRaw.toLowerCase();
        const args = argsArr.join(' ');

        // MODE GUARD - GHOST PRIVATE ENFORCEMENT
        const guard = modeGuard(sock, { ...msg, key: { ...msg.key, remoteJid: sender } }, command);
        if (!guard.allow) {
            if (guard.silent) return; // TOTAL SILENCE - non-owner in private mode
            return;
        }

        // Auto-save owner name on command usage
        if (msg.pushName && config.isOwner(sender)) {
            if (config.get('OWNER_NAME') !== msg.pushName) {
                config.set('OWNER_NAME', msg.pushName);
            }
        }

        // Build context
        const ctx = {
            sock, msg, from, sender, isGroup,
            command, args, argsArr,
            pushName: msg.pushName || 'User',
            reply: async (text, extra = {}) => {
                return sock.sendMessage(from, { text, ...extra }, { quoted: msg });
            },
            replyMedia: async (media, type = 'image', caption = '', extra = {}) => {
                const payload = { caption, ...extra };
                if (type === 'image') payload.image = media;
                else if (type === 'video') payload.video = media;
                else if (type === 'audio') { payload.audio = media; payload.mimetype = 'audio/mpeg'; }
                else if (type === 'document') { payload.document = media; payload.mimetype = extra.mimetype || 'application/octet-stream'; }
                else if (type === 'sticker') payload.sticker = media;
                return sock.sendMessage(from, payload, { quoted: msg });
            },
            react: async (emoji) => {
                return sock.sendMessage(from, {
                    react: { text: emoji, key: msg.key }
                });
            }
        };

        // Execute command
        if (commands[command]) {
            await commands[command](ctx);
        }

    } catch (err) {
        console.error('[HANDLER ERROR]', err);
    }
}

function getMessageText(msg) {
    const m = msg.message;
    if (!m) return '';
    if (m.conversation) return m.conversation;
    if (m.extendedTextMessage?.text) return m.extendedTextMessage.text;
    if (m.imageMessage?.caption) return m.imageMessage.caption;
    if (m.videoMessage?.caption) return m.videoMessage.caption;
    if (m.buttonsResponseMessage?.selectedDisplayText) return m.buttonsResponseMessage.selectedDisplayText;
    if (m.listResponseMessage?.title) return m.listResponseMessage.title;
    if (m.templateButtonReplyMessage?.selectedDisplayText) return m.templateButtonReplyMessage.selectedDisplayText;
    return '';
}

// Expose to commands
global.PEAK = {
    config,
    blacknode,
    getUptime: () => {
        const ms = Date.now() - START_TIME;
        const d = Math.floor(ms / 86400000);
        const h = Math.floor((ms % 86400000) / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        const s = Math.floor((ms % 60000) / 1000);
        return `${d}d ${h}h ${m}m ${s}s`;
    }
};

// START
connect().catch(e => {
    console.error('[FATAL]', e);
    process.exit(1);
});
