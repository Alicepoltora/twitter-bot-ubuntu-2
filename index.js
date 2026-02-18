import dotenv from 'dotenv';
dotenv.config();

import { TwitterApi } from 'twitter-api-v2';
import { HfInference } from "@huggingface/inference";

// --- Configuration ---
const HF_TOKEN = process.env.HF_TOKEN;
const INTERVAL_MS = (parseInt(process.env.POST_INTERVAL_HOURS) || 2) * 60 * 60 * 1000;

const twitterConfig = {
    appKey: process.env.TWITTER_API_KEY,
    appSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_SECRET,
};

// Initialize Clients
const hf = new HfInference(HF_TOKEN);
const client = new TwitterApi(twitterConfig).readWrite;

async function generateTweet(topic) {
    console.log(`[${new Date().toISOString()}] 🤖 Generating tweet for: "${topic}"...`);
    const model = "meta-llama/Meta-Llama-3-8B-Instruct";

    try {
        const response = await hf.chatCompletion({
            model: model,
            messages: [
                { role: "system", content: "You are a crypto-native social media manager. Write an engaging, short tweet (under 280 chars) about the given topic. Use crypto slang. The tweet should be in English. No hashtags." },
                { role: "user", content: `Write a tweet about: ${topic}` }
            ],
            max_tokens: 150
        });

        return response.choices[0].message.content.trim().replace(/^"|"$/g, '');
    } catch (error) {
        console.error("HF Error:", error.message);
        return null;
    }
}

async function runIteration() {
    try {
        const topics = (process.env.TWITTER_TOPICS || 'Crypto|AI').split('|').map(t => t.trim());
        const topic = topics[Math.floor(Math.random() * topics.length)];

        const text = await generateTweet(topic);
        if (!text) return;

        console.log(`[${new Date().toISOString()}] 🕊️ Posting to Twitter...`);
        const result = await client.v2.tweet(text);
        console.log(`[${new Date().toISOString()}] ✅ Success! Tweet ID: ${result.data.id}`);

    } catch (error) {
        console.error(`[${new Date().toISOString()}] ❌ Execution Error:`, error.message);
    }
}

// Main Loop
console.log("========================================");
console.log("🚀 UBUNTU BOT SERVICE STARTED");
console.log(`⏰ Interval: Every ${process.env.POST_INTERVAL_HOURS || 2} hours`);
console.log("========================================");

// Run immediately on start
runIteration();

// Then run on interval
setInterval(runIteration, INTERVAL_MS);
