const config = require('../config');

/**
 * GHOST PRIVATE MODE ENFORCER
 * - private/ghost: ONLY owner can use commands. Non-owner = TOTAL SILENCE, no reply.
 * - public: everyone can use
 * - .pair is ALWAYS allowed for EVERYONE (hidden command)
 * - Owner in group: bot replies in group even in private mode
 */
function modeGuard(sock, msg, command) {
    const mode = config.get('MODE').toLowerCase();
    const senderJid = msg.key.remoteJid;
    const fromMe = msg.key.fromMe;
    const isOwner = fromMe || config.isOwner(senderJid);

    // .pair = UNRESTRICTED - works for everyone, always
    if (command === 'pair') return { allow: true, silent: false };

    // Public mode = open to all
    if (mode === 'public') return { allow: true, silent: false };

    // Private / Ghost mode = ONLY OWNER
    if (mode === 'private' || mode === 'ghost') {
        if (isOwner) return { allow: true, silent: false };
        // NON-OWNER: ABSOLUTE SILENCE - do nothing, reply nothing
        return { allow: false, silent: true };
    }

    return { allow: true, silent: false };
}

module.exports = modeGuard;
