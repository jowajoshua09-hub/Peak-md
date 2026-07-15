const axios = require('axios');
const PEAK = global.PEAK;

// Fetch media buffer from BlackNode's returned URL
async function fetchBuffer(url) {
    try {
        const r = await axios.get(url, { 
            responseType: 'arraybuffer', 
            timeout: 180000,
            headers: { 'User-Agent': 'PEAK-MD/1.0.0' }
        });
        return Buffer.from(r.data);
    } catch { return null; }
}

// Extract media URL from any BlackNode POST response
function pickMediaUrl(obj) {
    const keys = ['url', 'image_url', 'video_url', 'image', 'video', 'download_url', 'link', 'result', 'output'];
    // Top-level check
    for (const k of keys) if (typeof obj[k] === 'string' && obj[k].startsWith('http')) return obj[k];
    // Nested check (data.result, response.output, etc.)
    for (const nested of ['data', 'result', 'response', 'output', 'images', 'videos']) {
        if (!obj[nested]) continue;
        if (typeof obj[nested] === 'string' && obj[nested].startsWith('http')) return obj[nested];
        for (const k of keys) if (typeof obj[nested][k] === 'string' && obj[nested][k].startsWith('http')) return obj[nested][k];
        if (Array.isArray(obj[nested]) && typeof obj[nested][0] === 'string' && obj[nested][0].startsWith('http')) return obj[nested][0];
    }
    return null;
}

module.exports = {
    // .imagine → POST /image/generate (exact match to your screenshot)
    imagine: async ({ args, reply, replyMedia, react }) => {
        const validStyles = ['realistic', 'anime', 'art', 'cartoon'];
        if (!args) return reply(`❌ Usage:
.imagine [prompt] [optional style]
Styles: ${validStyles.join(' / ')}
Example: .imagine futuristic African city at night anime`);

        // Parse prompt + optional style (last word = style if valid)
        const parts = args.split(' ');
        let style = null;
        let prompt = args;
        const lastWord = parts[parts.length - 1].toLowerCase();
        if (validStyles.includes(lastWord)) {
            style = lastWord;
            prompt = parts.slice(0, -1).join(' ');
        }

        await react('🎨');
        const res = await PEAK.blacknode.imagine(prompt, style); // POST request
        if (!res.success) return reply(`❌ Imagine Failed: ${res.error}`);

        const imageUrl = pickMediaUrl(res.data);
        if (!imageUrl) return reply(`❌ No image returned. Raw response:\n${JSON.stringify(res.data, null, 2).slice(0, 500)}`);

        const buf = await fetchBuffer(imageUrl);
        if (!buf) return reply(`❌ Failed to load image. Direct link:\n${imageUrl}`);

        await react('✅');
        return replyMedia(buf, 'image', 
`✨ **PEAK AI IMAGE GENERATOR**
📝 Prompt: ${prompt}
🎨 Style: ${style || 'default'}
> The Peak of Automation`
        );
    },

    // .veo → POST /ai/veo3
    veo: async ({ args, reply, replyMedia, react }) => {
        if (!args) return reply('❌ Usage: .veo [video prompt]');
        await react('🎬');
        const res = await PEAK.blacknode.veo3(args); // POST request
        if (!res.success) return reply(`❌ Veo Failed: ${res.error}`);

        const videoUrl = pickMediaUrl(res.data);
        if (!videoUrl) return reply(`🎬 Veo Response:\n${JSON.stringify(res.data, null, 2).slice(0, 3000)}`);

        const buf = await fetchBuffer(videoUrl);
        if (!buf) return reply(`🎬 Video ready: ${videoUrl}`);
        await react('✅');
        return replyMedia(buf, 'video', `🎬 **VEO 3**\nPrompt: ${args}`);
    },

    // .toanime → POST /ai/toanime
    toanime: async ({ args, reply, replyMedia, react }) => {
        if (!args) return reply('❌ Usage: .toanime [image URL]');
        await react('🎎');
        const res = await PEAK.blacknode.toanime(args); // POST request
        if (!res.success) return reply(`❌ ToAnime Failed: ${res.error}`);

        const imageUrl = pickMediaUrl(res.data);
        if (!imageUrl) return reply(`❌ No result. Raw response:\n${JSON.stringify(res.data, null, 2).slice(0, 500)}`);

        const buf = await fetchBuffer(imageUrl);
        if (!buf) return reply(`🎎 Result: ${imageUrl}`);
        await react('✅');
        return replyMedia(buf, 'image', `🎎 **TO ANIME**\nSource: ${args}`);
    },

    // .remini → POST /ai/remini
    remini: async ({ args, reply, replyMedia, react }) => {
        if (!args) return reply('❌ Usage: .remini [image URL]');
        await react('🖼️');
        const res = await PEAK.blacknode.remini(args); // POST request
        if (!res.success) return reply(`❌ Remini Failed: ${res.error}`);

        const imageUrl = pickMediaUrl(res.data);
        if (!imageUrl) return reply(`❌ No result. Raw response:\n${JSON.stringify(res.data, null, 2).slice(0, 500)}`);

        const buf = await fetchBuffer(imageUrl);
        if (!buf) return reply(`🖼️ HD Result: ${imageUrl}`);
        await react('✅');
        return replyMedia(buf, 'image', `🖼️ **REMINI HD ENHANCE**\nSource: ${args}`);
    }
};
