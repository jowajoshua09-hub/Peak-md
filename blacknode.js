const axios = require('axios');
require('dotenv').config();
const config = require('../config');

const BASE = process.env.API_BASE;
const KEY = process.env.BLACKNODE_API_KEY;

const blacknode = axios.create({
    baseURL: BASE,
    timeout: 120000,
    headers: {
        'x-api-key': KEY,
        'User-Agent': 'PEAK-MD/1.0.0 (StarDev-il)',
        'Content-Type': 'application/json'
    }
});

// Universal auth handler (your rules enforced)
async function request(endpointVar, params = {}, method = 'GET') {
    const endpoint = process.env[endpointVar]; // Pull EXACT path from .env
    if (!endpoint) throw new Error(`Missing .env variable: ${endpointVar}`);

    const query = { apikey: KEY };
    let payload = undefined;
    if (method.toUpperCase() === 'POST') {
        payload = { ...params, apikey: KEY };
    } else {
        Object.assign(query, params);
    }

    try {
        const res = await blacknode({
            method: method.toUpperCase(),
            url: endpoint,
            params: query,
            data: payload
        });
        return { success: true, data: res.data, status: res.status };
    } catch (err) {
        const msg = err.response?.data?.message || err.response?.data?.error || err.message;
        return { success: false, error: msg, status: err.response?.status || 500 };
    }
}

// ==============================================
# DOWNLOADERS (ALL GET) — EACH CALLS YOUR .ENV VARIABLE
# ==============================================
module.exports = {
    // YouTube (search = q | direct link = url)
    youtubeMp3: (input) => request('ENDPOINT_YOUTUBE_MP3', input.startsWith('http') ? { url: input } : { q: input }, 'GET'),
    youtubeMp4: (input, quality = null) => {
        const params = input.startsWith('http') ? { url: input } : { q: input };
        if (quality) params.quality = quality;
        return request('ENDPOINT_YOUTUBE_MP4', params, 'GET');
    },
    youtubeInfo: (url) => request('ENDPOINT_YOUTUBE_INFO', { url }, 'GET'),

    // Social downloads (URL only)
    tiktok: (url) => request('ENDPOINT_TIKTOK_DOWNLOAD', { url }, 'GET'),
    facebook: (url) => request('ENDPOINT_FACEBOOK_DOWNLOAD', { url }, 'GET'),
    instagram: (url) => request('ENDPOINT_INSTAGRAM_DOWNLOAD', { url }, 'GET'),
    spotifyTrack: (url) => request('ENDPOINT_SPOTIFY_TRACK', { url }, 'GET'),
    pinterestDownload: (url) => request('ENDPOINT_PINTEREST_DOWNLOAD', { url }, 'GET'),
    twitterDownload: (url) => request('ENDPOINT_TWITTER_DOWNLOAD', { url }, 'GET'),

    // Search/tools (query only)
    spotifySearch: (q) => request('ENDPOINT_SPOTIFY_SEARCH', { q }, 'GET'),
    lyrics: (q) => request('ENDPOINT_LYRICS_SEARCH', { q }, 'GET'),
    pinterestSearch: (q) => request('ENDPOINT_PINTEREST_SEARCH', { q }, 'GET'),
    weather: (q) => request('ENDPOINT_WEATHER', { q }, 'GET'),
    news: (query = 'general') => request('ENDPOINT_NEWS', { query }, 'GET'),
    country: (q) => request('ENDPOINT_COUNTRY', { q }, 'GET'),
    pairCode: (number) => request('ENDPOINT_PAIR_CODE', { number }, 'GET'),

    // ==============================================
    # AI (ALL POST) — EACH CALLS YOUR .ENV VARIABLE
    # ==============================================
    chatgpt: (q) => request('ENDPOINT_AI_CHATGPT', { q }, 'POST'),
    deepseek: (q) => request('ENDPOINT_AI_DEEPSEEK', { q }, 'POST'),
    claude: (q) => request('ENDPOINT_AI_CLAUDE', { q }, 'POST'),
    gemini: (q) => request('ENDPOINT_AI_GEMINI', { q }, 'POST'),
    aiVideo: (prompt) => request('ENDPOINT_AI_VIDEO', { prompt }, 'POST'),
    imageGenerate: (prompt, style = null) => {
        const body = { prompt };
        if (style) body.style = style;
        return request('ENDPOINT_IMAGE_GENERATE', body, 'POST');
    },
    removeBg: (imageUrl) => request('ENDPOINT_IMAGE_REMOVEBG', { url: imageUrl }, 'POST'),
    toanime: (imageUrl) => request('ENDPOINT_AI_TOANIME', { url: imageUrl }, 'POST'),
    remini: (imageUrl) => request('ENDPOINT_AI_REMINI', { url: imageUrl }, 'POST')
};
