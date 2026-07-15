const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const config = require('../config');

module.exports = {
    sticker: async ({ sock, from, msg, reply }) => {
        const quoted = msg.message?.imageMessage || msg.message?.videoMessage
            || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage
            || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.videoMessage;
        if (!quoted) return reply('❌ Reply to an image/video with .sticker');
        const stream = await downloadContentFromMessage(quoted, quoted.mimetype.includes('video') ? 'video' : 'image');
        let buf = Buffer.from([]);
        for await (const c of stream) buf = Buffer.concat([buf, c]);
        return sock.sendMessage(from, { sticker: buf }, { quoted: msg });
    },

    toimg: async ({ sock, from, msg, reply }) => {
        const quoted = msg.message?.stickerMessage
            || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.stickerMessage;
        if (!quoted || quoted.isAnimated) return reply('❌ Reply to a non-animated sticker with .toimg');
        const stream = await downloadContentFromMessage(quoted, 'image');
        let buf = Buffer.from([]);
        for await (const c of stream) buf = Buffer.concat([buf, c]);
        return sock.sendMessage(from, { image: buf }, { quoted: msg });
    },

    weather: async ({ args, reply }) => {
        if (!args) return reply('❌ Usage: .weather harare');
        return reply(`🌤️ **Weather: ${args}**\n(BlackNode endpoint coming soon — currently placeholder)`);
    },

    quotes: async ({ reply }) => {
        const q = [
            '"The only way to do great work is to love what you do." — Steve Jobs',
            '"Innovation distinguishes between a leader and a follower." — Steve Jobs',
            '"Success is not final, failure is not fatal: it is the courage to continue that counts." — Churchill'
        ];
        return reply(`💬 ${q[Math.floor(Math.random() * q.length)]}`);
    },

    calc: async ({ args, reply }) => {
        if (!args) return reply('❌ Usage: .calc 2+2*3');
        try {
            if (!/^[\d+\-*/().%\s]+$/.test(args)) throw 'Invalid expression';
            return reply(`🧮 ${args} = ${eval(args)}`);
        } catch (e) {
            return reply('❌ Invalid math expression');
        }
    },

    trt: async ({ args, reply }) => {
        if (!args) return reply('❌ Usage: .trt en|hello how are you');
        return reply(`🌐 Translate: ${args}\n(BlackNode endpoint coming soon)`);
    }
};
