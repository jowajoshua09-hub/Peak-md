const config = require('../config');

function ownerOnly(ctx) {
    if (!config.isOwner(ctx.sender)) {
        ctx.reply('❌ Only bot owner can use this');
        return false;
    }
    return true;
}

function groupOnly(ctx) {
    if (!ctx.isGroup) {
        ctx.reply('❌ This command only works in groups');
        return false;
    }
    return true;
}

module.exports = {
    tagall: async (ctx) => {
        const { sock, from, msg, args } = ctx;
        if (!groupOnly(ctx) || !ownerOnly(ctx)) return;
        const meta = await sock.groupMetadata(from);
        const text = `📢 **TAG ALL**\n${args || ''}`;
        return sock.sendMessage(from, {
            text,
            mentions: meta.participants.map(p => p.id)
        }, { quoted: msg });
    },

    hidetag: async (ctx) => {
        const { sock, from, msg, args } = ctx;
        if (!groupOnly(ctx) || !ownerOnly(ctx)) return;
        const meta = await sock.groupMetadata(from);
        return sock.sendMessage(from, {
            text: args || '👥',
            mentions: meta.participants.map(p => p.id)
        }, { quoted: msg });
    },

    kick: async ({ sock, from, msg, argsArr, isGroup, sender, reply }) => {
        if (!isGroup || !ownerOnly({ sender, reply })) return;
        const users = (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [])
            .concat(argsArr.filter(a => a.includes('@')).map(a => a.replace(/\D/g, '') + '@s.whatsapp.net'));
        if (!users.length) return reply('❌ Tag or mention users to kick');
        await sock.groupParticipantsUpdate(from, users, 'remove');
        return reply(`✅ Kicked ${users.length} user(s)`);
    },

    add: async ({ sock, from, args, reply, isGroup, sender }) => {
        if (!isGroup || !ownerOnly({ sender, reply })) return;
        const nums = args.split(/[, ]+/).map(n => n.replace(/\D/g, '') + '@s.whatsapp.net').filter(n => n.length > 15);
        if (!nums.length) return reply('❌ Usage: .add 263781234567,263781111222');
        await sock.groupParticipantsUpdate(from, nums, 'add');
        return reply(`✅ Added ${nums.length} user(s)`);
    },

    promote: async ({ sock, from, msg, reply, isGroup, sender }) => {
        if (!isGroup || !ownerOnly({ sender, reply })) return;
        const users = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (!users.length) return reply('❌ Tag a user to promote');
        await sock.groupParticipantsUpdate(from, users, 'promote');
        return reply('✅ Promoted to admin');
    },

    demote: async ({ sock, from, msg, reply, isGroup, sender }) => {
        if (!isGroup || !ownerOnly({ sender, reply })) return;
        const users = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (!users.length) return reply('❌ Tag an admin to demote');
        await sock.groupParticipantsUpdate(from, users, 'demote');
        return reply('✅ Demoted from admin');
    },

    link: async ({ sock, from, reply, isGroup, sender }) => {
        if (!isGroup || !ownerOnly({ sender, reply })) return;
        const code = await sock.groupInviteCode(from);
        return reply(`🔗 Group Link: https://chat.whatsapp.com/${code}`);
    },

    revoke: async ({ sock, from, reply, isGroup, sender }) => {
        if (!isGroup || !ownerOnly({ sender, reply })) return;
        const code = await sock.groupRevokeInvite(from);
        return reply(`🔄 New Link: https://chat.whatsapp.com/${code}`);
    },

    welcome: async ({ reply, sender }) => {
        if (!ownerOnly({ sender, reply })) return;
        return reply('👋 Welcome system enabled (placeholder - extend with DB)');
    },
    goodbye: async ({ reply, sender }) => {
        if (!ownerOnly({ sender, reply })) return;
        return reply('👋 Goodbye system enabled (placeholder - extend with DB)');
    },
    antilink: async ({ reply, sender }) => {
        if (!ownerOnly({ sender, reply })) return;
        return reply('🔗 Antilink toggled (placeholder - extend with DB)');
    },
    antibot: async ({ reply, sender }) => {
        if (!ownerOnly({ sender, reply })) return;
        return reply('🤖 Antibot toggled (placeholder - extend with DB)');
    }
};
