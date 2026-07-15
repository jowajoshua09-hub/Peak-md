require('dotenv').config();
const fs = require('fs-extra');
const path = require('path');

const configPath = path.join(__dirname, 'config.json');

// Default runtime config (overridden by config.json if exists)
const defaultConfig = {
    OWNER_NUMBER: process.env.OWNER_NUMBER || '263781234567',
    SESSION_ID: process.env.SESSION_ID || 'peak-md-session',
    MODE: process.env.MODE || 'private',
    PREFIX: process.env.PREFIX || '.',
    BOT_NAME: process.env.BOT_NAME || 'PEAK-MD',
    OWNER_NAME: process.env.OWNER_NAME || 'Owner',
    API_BASE: process.env.API_BASE || 'https://blacknodezw.zone.id/api',
    BLACKNODE_API_KEY: process.env.BLACKNODE_API_KEY || '',
    PAIR_SITE: process.env.PAIR_SITE || 'https://blacknodezw.zone.id/pair',
    CREATOR: 'StarDev-il',
    CREATOR_AKA: 'Star Tech',
    VERSION: '1.0.0',
    TAGLINE: 'The Peak of Automation',
    BOT_IMAGE: './media/angel.jpg'
};

// Load persisted config
let runtimeConfig = { ...defaultConfig };
if (fs.existsSync(configPath)) {
    try {
        const saved = fs.readJsonSync(configPath);
        runtimeConfig = { ...runtimeConfig, ...saved };
    } catch (e) {
        console.warn('[CONFIG] Failed to load config.json, using defaults');
    }
}

// Save to disk
function saveConfig() {
    try {
        fs.writeJsonSync(configPath, {
            MODE: runtimeConfig.MODE,
            OWNER_NAME: runtimeConfig.OWNER_NAME
        }, { spaces: 2 });
    } catch (e) {
        console.error('[CONFIG] Save failed:', e.message);
    }
}

module.exports = {
    get: (key) => runtimeConfig[key],
    set: (key, value) => {
        runtimeConfig[key] = value;
        if (['MODE', 'OWNER_NAME'].includes(key)) saveConfig();
        return value;
    },
    getAll: () => ({ ...runtimeConfig }),
    isOwner: (jid) => {
        const num = jid.split('@')[0].replace(/\D/g, '');
        const owner = runtimeConfig.OWNER_NUMBER.replace(/\D/g, '');
        return num === owner || num === owner.replace(/^0+/, '');
    },
    getModeDisplay: () => {
        const m = runtimeConfig.MODE.toLowerCase();
        if (m === 'private' || m === 'ghost') return 'Ghost Private ✓';
        return 'Public';
    }
};
