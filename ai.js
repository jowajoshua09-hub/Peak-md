const PEAK = global.PEAK;

// Standard handler for ALL POST AI chat endpoints
async function aiReply(ctx, aiFunction, label) {
    const { args, reply, react } = ctx;
    if (!args) return reply(`❌ Usage: .${label} your question here`);
    
    await react('🤖');
    const res = await aiFunction(args); // Calls POST endpoint
    
    if (!res.success) return reply(`❌ ${label.toUpperCase()} Error: ${res.error}`);
    
    // Extract answer from common BlackNode response formats
    const answer = 
        res.data?.answer || 
        res.data?.result || 
        res.data?.response || 
        res.data?.text || 
        res.data?.content || 
        res.data?.data?.answer ||
        JSON.stringify(res.data, null, 2);
    
    await react('✅');
    return reply(`🤖 **${label.toUpperCase()}**\n\n${String(answer).slice(0, 4000)}`);
}

module.exports = {
    ai: (ctx) => aiReply(ctx, PEAK.blacknode.gpt4, 'gpt4'),
    deepseek: (ctx) => aiReply(ctx, PEAK.blacknode.deepseek, 'deepseek'),
    claude: (ctx) => aiReply(ctx, PEAK.blacknode.claude, 'claude'),
    gemini: (ctx) => aiReply(ctx, PEAK.blacknode.gemini, 'gemini'),
    blackbox: (ctx) => aiReply(ctx, PEAK.blacknode.blackbox, 'blackbox')
};
